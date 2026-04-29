"use client";

import { useEffect, useState } from "react";
import axiosApiV2 from "../axios";
import { DataTable } from "../components/ui/DataTable";
import { List, ShoppingCart } from "lucide-react";
import { Label } from "../components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "../components/ui/select";
import { toast } from "react-toastify";
import {
  type Product,
  getProductColumns,
} from "../components/app/product-columns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Button } from "../components/ui/button";

export default function ProductCustomerPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<
    { id: number; category_name: string }[]
  >([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const [orderModalOpen, setOrderModalOpen] = useState(false);
const [currentProduct, setCurrentProduct] = useState<Product | null>(null);
const [quantity, setQuantity] = useState(1);

  // Fetch all products
  const fetchProducts = async () => {
    try {
      const res = await axiosApiV2.get("webinven/data/product/list");
      const productList = res.data.rows || [];
      console.log(productList);
      setProducts(productList);

      // Derive unique categories from product list
      const uniqueCategories = Array.from(
        new Map<number, { id: number; category_name: string }>(
          productList
            .filter((p: any) => p.category_id && p.category_name)
            .map((p: any) => [
              p.category_id as number,
              {
                id: p.category_id as number,
                category_name: p.category_name as string,
              },
            ])
        ).values()
      );
      setCategories(uniqueCategories);
    } catch (error) {
      console.error("Error loading products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
    // fetchCategories();
  }, []);

  // Filter products by selected category
  const filteredProducts =
    selectedCategory === "all"
      ? products
      : products.filter((p) => String(p.category_id) === selectedCategory);

  // Handle ordering a product
  // Handle ordering a product
  const handleOrder = (product: Product) => {
  setCurrentProduct(product);
  setQuantity(1);
  setOrderModalOpen(true);
};


  const columns = getProductColumns({
    onEdit: undefined,
    onDelete: undefined,
    extraActions: [
      {
        label: "Order",
        icon: ShoppingCart,
        action: handleOrder,
      },
    ],
  });

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="space-y-6">
        {/* Filter Dropdown */}
        <div className="w-72">
          <Label className="text-sm font-medium">Filter by Category</Label>
          <Select
            value={selectedCategory}
            onValueChange={(val) => setSelectedCategory(val)}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>
                  {c.category_name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Product Table */}
        <DataTable
          columns={columns}
          data={filteredProducts}
          icon={List}
          searchKey="product_name"
          searchPlaceholder="Search products..."
          badge={{
            count: filteredProducts.length,
            label: filteredProducts.length === 1 ? "product" : "products",
          }}
          className="w-full"
        />
      </div>
      {currentProduct && (
  <Dialog open={orderModalOpen} onOpenChange={setOrderModalOpen}>
    <DialogContent className="max-w-md p-6 space-y-4">
      <DialogHeader>
        <DialogTitle>Order: {currentProduct.product_name}</DialogTitle>
      </DialogHeader>

      <div className="space-y-3">
        <label className="block text-sm font-medium text-slate-700">Quantity</label>
        <input
          type="number"
          min={1}
          max={currentProduct.stock}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="w-full border rounded-lg px-3 py-2"
        />
        <div>Total: ${(quantity * currentProduct.price).toFixed(2)}</div>
        {quantity < 1 || quantity > currentProduct.stock && (
          <p className="text-red-500 text-sm">Enter 1-{currentProduct.stock}</p>
        )}
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <Button variant="outline" onClick={() => setOrderModalOpen(false)}>
          Cancel
        </Button>
        <Button
          onClick={async () => {
            if (quantity < 1 || quantity > currentProduct.stock) return;
            try {
              await axiosApiV2.post("webinven/data/order", {
                product_id: currentProduct.id,
                quantity,
              });
              toast.success(`Ordered ${quantity} x "${currentProduct.product_name}"`);
              setOrderModalOpen(false);
              fetchProducts();
            } catch (err: any) {
              toast.error(err.response?.data?.message || "Failed to place order");
            }
          }}
        >
          Place Order
        </Button>
      </div>
    </DialogContent>
  </Dialog>
)}

    </div>
    
  );
}
