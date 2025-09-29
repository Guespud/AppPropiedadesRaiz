namespace Application.DTOs;

public class MongoDiagnosticDto
{
    public bool Connected { get; set; }
    public string? Message { get; set; }
    public string? ServerVersion { get; set; }
    public MongoSettingsDto Settings { get; set; } = new();
    public MongoCountsDto Counts { get; set; } = new();
}

public class MongoSettingsDto
{
    public string? ConnectionString { get; set; }
    public string? Database { get; set; }
    public string? PropertiesCollection { get; set; }
}

public class MongoCountsDto
{
    public long? Properties { get; set; }
}
