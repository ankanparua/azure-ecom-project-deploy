import { BlobServiceClient } from "@azure/storage-blob";
import multer from "multer";
import { v4 as uuidv4 } from "uuid";
import dotenv from "dotenv";
dotenv.config();

if (!process.env.AZURE_STORAGE_CONNECTION_STRING) {
  throw new Error("AZURE_STORAGE_CONNECTION_STRING is missing");
}
const blobServiceClient =
  BlobServiceClient.fromConnectionString(
    process.env.AZURE_STORAGE_CONNECTION_STRING
  );

const containerClient =
  blobServiceClient.getContainerClient("uploads");

const upload = multer({
  storage: multer.memoryStorage(),
});

async function uploadToBlob(file) {

  const blobName =
    `${uuidv4()}-${file.originalname}`;

  const blockBlobClient =
    containerClient.getBlockBlobClient(blobName);

  await blockBlobClient.upload(
    file.buffer,
    file.size,
    {
      blobHTTPHeaders: {
        blobContentType: file.mimetype,
      },
    }
  );

  return blockBlobClient.url;
}

export {
  upload,
  uploadToBlob,
};