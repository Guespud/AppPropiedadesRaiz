Project development guidelines (advanced)

This document captures project-specific knowledge to speed up onboarding and daily work. It assumes familiarity with .NET, xUnit, and MongoDB.

1) Build and run (net9.0)
- SDK: .NET 9 (TargetFramework net9.0 across all projects).
- Solution: api.sln aggregates projects: Api (ASP.NET Core), Application, Domain, Infrastructure, and Api.Tests.
- Restore + build:
  - dotnet restore api.sln
  - dotnet build api.sln -c Debug
- Run the Web API (development):
  - cd src/Api
  - dotnet run
  - Swagger is enabled only in Development (ASPNETCORE_ENVIRONMENT=Development). Default CORS policy allows any origin/headers/methods.
- Configuration (MongoDB):
  - File: src/Api/appsettings.json
    {
      "MongoSettings": {
        "ConnectionString": "mongodb://localhost:27017",
        "Database": "CleanArchitectureDb",
        "PropertiesCollection": "Properties"
      }
    }
  - The Infrastructure layer binds MongoSettings from the MongoSettings section. See Infrastructure/Settings/MongoSettings.cs.
  - Override via environment variables using the standard ASP.NET Core naming:
    - MongoSettings__ConnectionString
    - MongoSettings__Database
    - MongoSettings__PropertiesCollection
  - The Mongo client is created at runtime in Infrastructure.Persistence.MongoDbContext; no connection is attempted during app startup, only when the context is used.

2) Testing
- Framework: xUnit 2.9.0 with Microsoft.NET.Test.Sdk 17.11.1; coverage via coverlet.collector (already referenced in tests/Api.Tests/Api.Tests.csproj).
- Run all tests:
  - dotnet test api.sln -c Debug
- Filter tests:
  - dotnet test api.sln --filter FullyQualifiedName~Api.Tests
  - dotnet test tests/Api.Tests/Api.Tests.csproj --filter DisplayName~Smoke
- Collect coverage (Coverlet collector):
  - dotnet test tests/Api.Tests/Api.Tests.csproj -p:CollectCoverage=true -p:CoverletOutputFormat=cobertura
- Existing example test (already in repo): tests/Api.Tests/SmokeTests.cs
  - Validates DTO-to-entity mapping (CreatePropertyDto.ToEntity). This test should pass with current code.
- Adding a new test
  - Create a new file under tests/Api.Tests, e.g., PropertiesControllerTests.cs
  - Example content that compiles against current abstractions without hitting MongoDB:
    using Application.DTOs;
    using Xunit;
    
    namespace Api.Tests;
    
    public class DtoRoundTripTests
    {
        [Fact]
        public void PropertyDto_ToEntity_RoundTrip_PreservesData()
        {
            var create = new CreatePropertyDto
            {
                IdOwner = "owner-x",
                Name = "Casa",
                AddressProperty = "Av 1 #2-3",
                PriceProperty = 999.99m,
                Image = "https://example.com/x.jpg"
            };
            var entity = create.ToEntity();
            var dto = entity.ToDto();
            Assert.Equal(create.IdOwner, dto.IdOwner);
            Assert.Equal(create.Name, dto.Name);
            Assert.Equal(create.AddressProperty, dto.AddressProperty);
            Assert.Equal(create.PriceProperty, dto.PriceProperty);
            Assert.Equal(create.Image, dto.Image);
        }
    }
  - Then run: dotnet test tests/Api.Tests/Api.Tests.csproj
  - Keep tests unit-level by targeting Application/Domain where possible; avoid hitting Infrastructure (Mongo) in unit tests. For API/controller integration tests, prefer WebApplicationFactory with a test composition root that replaces IPropertyRepository.

3) Project-specific development notes
- Architecture
  - Domain: entities and value objects; depends only on MongoDB.Bson for attributes/ids.
  - Application: DTOs and repository abstractions (Application.Abstractions.Repositories.IPropertyRepository) and mapping helpers in Application.DTOs.
  - Infrastructure: Mongo connectivity and repository implementations. DependencyInjection.AddInfrastructure wires:
    - services.Configure<MongoSettings>(...)
    - services.AddSingleton<MongoDbContext>()
    - services.AddScoped<IPropertyRepository, PropertyRepository>()
  - Api: thin controllers using the repository abstraction. Swagger is wired via Swashbuckle.
- Mongo specifics
  - Collection resolution: Infrastructure.Repositories.PropertyRepository attempts to resolve the collection name case-insensitively by checking existing collection names; if it cannot list collections (permissions) it uses the configured name as-is.
  - Diagnostics endpoint: GET /api/mongo/diagnostic pings Mongo and returns connection info and basic counts. Useful when validating environment configuration.
- Controllers
  - PropertiesController: REST endpoints
    - GET /api/Properties → IEnumerable<PropertyDto>
    - GET /api/Properties/{id} → PropertyDto | 404
    - POST /api/Properties with CreatePropertyDto → 201 Created + Location header
  - All controller methods are cancellation-aware; pass CancellationToken where available in integration tests.
- DTO mapping helpers
  - CreatePropertyDto.ToEntity() and PropertyItem.ToDto() (in Application.DTOs) are the source of truth for data shape; SmokeTests exercises these mappings.
- Running without Mongo
  - The API will start regardless of Mongo availability. Hitting repository-backed endpoints will attempt to use Mongo. For local dev without Mongo, limit yourself to unit tests or mock IPropertyRepository for controller tests.
- Code style
  - Nullable reference types and implicit usings are enabled. Prefer explicit async Task methods with CancellationToken parameters. Keep Infrastructure free of application logic, and do not bring Mongo types into Application or Api layers except through abstractions.
- Troubleshooting
  - Connection issues: verify MongoSettings via /api/mongo/diagnostic. Ensure environment variables map correctly (double underscore naming) if overriding configuration.
  - If collection names differ by case in existing databases, PropertyRepository will try lower/Upper-first variants before using the configured name.

4) Quickstart cheat sheet
- Restore/build: dotnet restore api.sln && dotnet build api.sln
- Run API: dotnet run --project src/Api/Api.csproj
- Open Swagger (Development): https://localhost:5001/swagger or http://localhost:5000/swagger depending on Kestrel URLs.
- Run tests (all): dotnet test api.sln
- Run tests (single): dotnet test tests/Api.Tests/Api.Tests.csproj --filter FullyQualifiedName~Api.Tests.SmokeTests.Mapping_From_CreatePropertyDto_To_Entity_Works
- Coverage: dotnet test tests/Api.Tests/Api.Tests.csproj -p:CollectCoverage=true