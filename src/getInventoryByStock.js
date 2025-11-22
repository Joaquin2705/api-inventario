const AWS = require("aws-sdk");
const dynamodb = new AWS.DynamoDB.DocumentClient();
const TABLE = process.env.INVENTORY_TABLE || "Inventario";

exports.handler = async (event) => {
  try {
    const qs = event.queryStringParameters || {};
    const tenantId = qs.tenant_id;
    const minStock = qs.minStock ? Number(qs.minStock) : 0;

    if (!tenantId) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Falta tenant_id en query string" })
      };
    }

    const params = {
      TableName: TABLE,
      KeyConditionExpression: "tenant_id = :tenant",
      ExpressionAttributeValues: {
        ":tenant": tenantId
      }
    };

    const result = await dynamodb.query(params).promise();

    const itemsFiltrados = (result.Items || []).filter(
      (it) => (it.cantidadstock || 0) >= minStock
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ items: itemsFiltrados })
    };
  } catch (err) {
    console.error("Error getInventoryByStock:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Error interno" })
    };
  }
};
