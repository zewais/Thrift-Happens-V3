import { useState, useEffect, type ChangeEvent, type SubmitEvent } from "react";
import type { ClothingProduct } from "../data/data";
import axios from "axios";

import getAuthHeader from "../utils/getAuthHeaders";

export default function useProducts() {
  const [responseMessage, setResponseMessage] = useState<string>("");
  const [clothesArticle, setClothesArticle] = useState<ClothingProduct>({
    id: 0,
    name: "",
    image: "",
    fit: "men",
    category: "t-shirt",
    size: "M",
    color: "",
    description: "",
    price: 0,
    quantity: 0,
    itemQuantity: 0,
  });
  const [products, setProducts] = useState<ClothingProduct[]>([]);
  async function getProductsFromDB() {
    try {
      const { data } = await axios.get("http://localhost:3000/data");
      setProducts(
        data.sort((a: ClothingProduct, b: ClothingProduct) => b.id - a.id),
      );
      //   setItemsQuantity(
      //     data.map((prod: ClothingProduct) => ({
      //       id: prod.id,
      //       userQuantity: 0,
      //       remainQuantity: prod.quantity,
      //     })),
      //   );
    } catch (error) {
      console.log(error);
    }
  }

  useEffect(() => {
    async function getProductsFromDB() {
      try {
        const { data } = await axios.get("http://localhost:3000/data");
        setProducts(
          data.sort((a: ClothingProduct, b: ClothingProduct) => b.id - a.id),
        );
      } catch (error) {
        console.log(error);
      }
    }
    getProductsFromDB();
  }, []);

  function handleOnChange(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    const { name, value } = e.target;
    const numericFields = ["id", "price", "quantity", "itemQuantity"];

    setClothesArticle((prevArticle) => ({
      ...prevArticle,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }));
  }

  async function handleOnSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    if (clothesArticle.id === 0) {
      try {
        await axios
          .post(
            "http://localhost:3000/data",
            {
              ...clothesArticle,
              id: parseInt((Math.random() * 10000).toFixed(0)),
            },
            getAuthHeader(),
          )
          .then((response) => setResponseMessage(response.data.message));
      } catch (error) {
        console.log(error);
      }
    } else {
      try {
        await axios
          .patch(
            `http://localhost:3000/data/${clothesArticle.id}`,
            {
              clothesArticle,
            },
            getAuthHeader(),
          )
          .then((response) => setResponseMessage(response.data.message));
      } catch (error) {
        console.log(error);
      }
    }
    setClothesArticle({
      id: 0,
      name: "",
      image: "",
      fit: "men",
      category: "t-shirt",
      size: "M",
      color: "",
      description: "",
      price: 0,
      quantity: 0,
      itemQuantity: 0,
    });
    await getProductsFromDB();
  }

  async function handleDeleteClothesItem(id: number) {
    try {
      await axios
        .delete(`http://localhost:3000/data/${id}`, getAuthHeader())
        .then((response) => setResponseMessage(response.data.message))
        .then(() => getProductsFromDB());
    } catch (error) {
      console.log(error);
    }
  }

  function handleEditClothesItem(id: number) {
    const articleToEdit = products.find((item) => item.id === id);
    if (!articleToEdit) return;
    setClothesArticle({ ...articleToEdit });
  }

  return {
    products,
    responseMessage,
    getProductsFromDB,
    handleOnChange,
    handleOnSubmit,
    handleDeleteClothesItem,
    handleEditClothesItem,
  };
}
