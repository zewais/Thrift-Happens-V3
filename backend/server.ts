//Backend server to serve Mongo DB
//imports
import express, { urlencoded, type Express } from "express";
import mongoose from "mongoose";
import cors from "cors";
import "dotenv/config";
import ClothesItem from "./models/clothesItem";
import { request } from "node:http";

const server: Express = express();
const port: number = 3000;
const { MONGO_URI } = process.env;

server.use(express.urlencoded({ extended: true }));
server.use(express.json());
server.use(cors());

if (!MONGO_URI) {
  throw new Error("MONGO_URI is not found in .env file");
}

mongoose
  .connect(MONGO_URI)
  .then(() =>
    server.listen(port, () => {
      console.log(`Connected to DB\nListening on port ${port}`);
    }),
  )
  .catch((error) => console.log(error));

server.get("/", (request, response) => {
  response.send("Server Live");
});

server.get("/data", async (request, response) => {
  try {
    await ClothesItem.find().then((data) => response.status(200).send(data));
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

server.post("/data", async (request, response) => {
  const {
    id,
    name,
    image,
    fit,
    category,
    size,
    color,
    description,
    price,
    quantity,
    itemQuantity,
  } = request.body;
  const newArticle = new ClothesItem({
    id,
    name,
    image,
    fit,
    category,
    size,
    color,
    description,
    price,
    quantity,
    itemQuantity,
  });
  try {
    await newArticle.save();
    response
      .status(200)
      .send({ message: `Article added successfully with id ${id}` });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

server.delete("/data/:id", async (request, response) => {
  const id = Number(request.params.id);
  try {
    await ClothesItem.findOneAndDelete({ id });
    response
      .status(200)
      .send({ message: `Item deleted successfully with id ${id}` });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});

server.patch("/data/:id", async (request, response) => {
  const id = Number(request.params.id);
  const { clothesArticle } = request.body;
  try {
    await ClothesItem.findOneAndUpdate({ id }, { ...clothesArticle });
    response
      .status(200)
      .send({ message: `Item with ${id} is successfully modified` });
  } catch (error) {
    console.log(error);
    response.status(500).send(error);
  }
});
