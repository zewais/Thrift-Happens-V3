import { useState, type ChangeEvent, type SubmitEvent } from "react";
import type { ClothingProduct } from "../data/data";
import ItemsContainer from "./ItemsContainer";
import NavBar from "./NavBar";
import CheckoutContainer from "./CheckoutContainer";
import axios from "axios";
import FormComponent from "./FormComponent";
// interface ThriftHappensAppProps {
//   products: ClothingProduct[];
// }

export default function ThriftHappensApp() {
  const [products, setProducts] = useState<ClothingProduct[]>([]);
  const [itemsQuantity, setItemsQuantity] = useState<ItemsQuantity[]>([]);
  const [checkoutItems, setCheckoutItems] = useState<CheckoutItem[]>([]);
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

  function handleAdjustQuantityCounter(
    id: number,
    delta: number,
    remainQuantity: number,
  ) {
    setItemsQuantity((prevData) =>
      prevData.map((prev) =>
        prev.id === id
          ? {
              ...prev,
              userQuantity: Math.max(
                prev.userQuantity + delta <= remainQuantity
                  ? prev.userQuantity + delta
                  : prev.userQuantity,
                0,
              ),
              // remainQuantity: Math.max(
              //   prev.remainQuantity - delta <= remainQuantity
              //     ? prev.remainQuantity - delta
              //     : prev.remainQuantity,
              //   0,
              // ),
            }
          : { ...prev },
      ),
    );
  }

  function handleAddToCheckout(
    id: number,
    image: string,
    name: string,
    quantity: number,
    userQuantity: number,
    price: number,
  ) {
    setCheckoutItems((prevCheckout) => {
      const exists = prevCheckout.some((item) => item.id === id);

      if (exists) {
        return prevCheckout.map((item) =>
          item.id === id
            ? { ...item, userQuantity: item.userQuantity + userQuantity }
            : item,
        );
      }

      return [
        ...prevCheckout,
        { id, image, name, quantity, userQuantity, price },
      ];
    });
    setItemsQuantity((prevItems) =>
      prevItems.map((prev) =>
        prev.id === id
          ? {
              ...prev,
              userQuantity: 0,
              remainQuantity: prev.remainQuantity - prev.userQuantity,
            }
          : { ...prev },
      ),
    );
  }

  function handleRemoveFromCheckout(id: number) {
    const returnProduct = products.find((prod) => prod.id === id);
    if (!returnProduct) return;
    setCheckoutItems((prevItems) => prevItems.filter((item) => item.id !== id));
    setItemsQuantity((prevItems) =>
      prevItems.map((item) => {
        return item.id === id
          ? { ...item, remainQuantity: returnProduct.quantity }
          : { ...item };
      }),
    );
  }

  function handleEmptyCheckout() {
    getProductsFromDB();
    setCheckoutItems([]);
  }

  const checkoutTotal = checkoutItems.reduce(
    (total, item) => total + item.price * item.userQuantity,
    0,
  );

  return (
    <div>
      <NavBar />
      <div className="MainAppBody">
        <ItemsContainer
          products={products}
          itemsQuantity={itemsQuantity}
          handleAdjustQuantityCounter={handleAdjustQuantityCounter}
          handleAddToCheckout={handleAddToCheckout}
          handleDeleteClothesItem={handleDeleteClothesItem}
          handleEditClothesItem={handleEditClothesItem}
        />
        <CheckoutContainer
          checkoutItems={checkoutItems}
          checkoutTotal={checkoutTotal}
          handleRemoveFromCheckout={handleRemoveFromCheckout}
          handleEmptyCheckout={handleEmptyCheckout}
        />
        <FormComponent
          clothesArticle={clothesArticle}
          responseMessage={responseMessage}
          handleOnChange={handleOnChange}
          handleOnSubmit={handleOnSubmit}
        />
      </div>
    </div>
  );
}
