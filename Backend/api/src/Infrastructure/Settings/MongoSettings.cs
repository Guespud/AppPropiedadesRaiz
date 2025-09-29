namespace Infrastructure.Settings;

public class MongoSettings
{
    public const string SectionName = "MongoSettings";
    public string ConnectionString { get; set; } = string.Empty;
    public string Database { get; set; } = string.Empty;
    public string PropertiesCollection { get; set; } = "Properties";
}
