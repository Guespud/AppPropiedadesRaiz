FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY api/ api/
WORKDIR /src/api
RUN dotnet restore api.sln

RUN dotnet publish ./src/Api/Api.csproj -c Release -o /app/out /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app

COPY --from=build /app/out ./out

ENV ASPNETCORE_URLS=http://+:5000
EXPOSE 5000

# Ensure web root exists for static files (images)
RUN mkdir -p /app/wwwroot/images

ENTRYPOINT ["dotnet", "/app/out/Api.dll"]
