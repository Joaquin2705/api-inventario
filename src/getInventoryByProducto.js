const AWS = require("aws-sdk");
const dynamodb = new AWS.DynamoDB.DocumentClient();
const TABLE = process.env.INVENTORY_TABLE || "Inventario";

exports.handler = async (event) => {
  try {
    const qs = event.queryStringParameters || {};
    const tenantId = qs.tenant_id;
    const producto_id =
      event.pathParameters && event.pathParameters.producto_id;

    if (!tenantId || !producto_id) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "Faltan tenant_id o producto_id" })
      };
    }

    const params = {
      TableName: TABLE,
      KeyConditionExpression:
        "tenant_id = :tenant AND producto_id = :prod",
      ExpressionAttributeValues: {
        ":tenant": tenantId,
        ":prod": producto_id
      }
    };

    const result = await dynamodb.query(params).promise();

    return {
      statusCode: 200,
      body: JSON.stringify({ items: result.Items || [] })
    };
  } catch (err) {
    console.error("Error getInventoryByProducto:", err);
    return {
      statusCode: 500,
      body: JSON.stringify({ message: "Error interno" })
    };
  }
};
