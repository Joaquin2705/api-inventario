const AWS = require("aws-sdk");
const dynamodb = new AWS.DynamoDB.DocumentClient();
const TABLE = process.env.INVENTORY_TABLE || "Inventario";

exports.handler = async (event) => {
  try {
    const qs = event.queryStringParameters || {};
    const tenantId = qs.tenant_id;
    const lote_id = event.pathParameters && event.pathParameters.lote_id;

    if (!tenantId || !lote_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Faltan tenant_id o lote_id" })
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
      (it) => it.lote_id === lote_id
    );

    return {
      statusCode: 200,
      body: JSON.stringify({ items: itemsFiltrados })
    };
  } catch (err) {
    console.error("Error getInventoryByLote:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Error interno" })
    };
  }
};
