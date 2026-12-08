import { useState, useEffect } from "react";
import type { ClothingProduct } from "../data/data";
import axios from "axios";

export default function useProducts() {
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

  return {
    products,
    getProductsFromDB,
  };
}
