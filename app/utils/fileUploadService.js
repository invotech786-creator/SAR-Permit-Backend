import {
  PutObjectCommand,
  DeleteObjectCommand
} from "@aws-sdk/client-s3";
import s3Client from "../config/s3Client.js";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import dotenv from 'dotenv';

dotenv.config();

const BUCKET_NAME = process.env.OCI_BUCKET;

const generateFileName = (originalName) => {
  const ext = path.extname(originalName);
  return `${Date.now()}_${uuidv4()}${ext}`;
};

const getFilePath = (filename, folder = "uploads", userFolder = "") => {
  const datePath = new Date().toISOString().split("T")[0].replace(/-/g, "/"); // Y/m/d
  let p = `${folder}/${datePath}`;
  if (userFolder) p += `/${userFolder}`;
  return `${p}/${filename}`;
};

export const uploadFileToS3 = async (fileBuffer, originalName, folder = "uploads", userFolder = "") => {
  const filename = generateFileName(originalName);
  const filePath = getFilePath(filename, folder, userFolder);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: filePath,
    Body: fileBuffer,
    ACL: "public-read"
  });

  await s3Client.send(command);

  const fileUrl = `${process.env.OCI_ENDPOINT}/${BUCKET_NAME}/${filePath}`;
  return fileUrl;
};

export const deleteFileFromS3 = async (url) => {
  const urlObj = new URL(url);
  const key = decodeURIComponent(urlObj.pathname.replace(`/${BUCKET_NAME}/`, ""));

  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  });

  await s3Client.send(command);
  return true;
};
