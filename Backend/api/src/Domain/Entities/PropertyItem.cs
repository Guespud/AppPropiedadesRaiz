using MongoDB.Bson;
using MongoDB.Bson.Serialization.Attributes;

namespace Domain.Entities;

[BsonIgnoreExtraElements]
public sealed class PropertyItem
{
    [BsonId]
    [BsonRepresentation(BsonType.ObjectId)]
    public string Id { get; set; } = string.Empty;

    [BsonElement("idOwner")]
    public string IdOwner { get; set; } = string.Empty;

    [BsonElement("name")]
    public string Name { get; set; } = string.Empty;

    [BsonElement("addressProperty")]
    public string AddressProperty { get; set; } = string.Empty;

    [BsonElement("priceProperty")]
    public decimal PriceProperty { get; set; }

    [BsonElement("image")]
    public string Image { get; set; } = string.Empty;
}
