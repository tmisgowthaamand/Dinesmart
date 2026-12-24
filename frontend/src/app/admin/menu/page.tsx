"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Category, MenuItem } from "@/types";
import { menuService } from "@/services/menu.service";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function AdminMenuPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80"
  );
  const [isVeg, setIsVeg] = useState(true);

  const loadData = async () => {
    const [menuData, catData] = await Promise.all([
      menuService.getMenuItems(),
      menuService.getCategories(),
    ]);
    setItems(menuData);
    setCategories(catData);
    if (!categoryId && catData.length > 0) setCategoryId(catData[0].id);
  };

  useEffect(() => {
    loadData().catch(() => {});
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await menuService.createMenuItem({
        name,
        categoryId,
        price: Number(price),
        description,
        image,
        isVeg,
        isAvailable: true,
      });
      setName("");
      setPrice("");
      setDescription("");
      toast("Menu item added");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to create item", "error");
    }
  };

  const toggleAvailability = async (item: MenuItem) => {
    try {
      await menuService.updateMenuItem(item.id, { isAvailable: !item.isAvailable });
      toast(`${item.name} marked ${!item.isAvailable ? "available" : "unavailable"}`);
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await menuService.deleteMenuItem(id);
      toast("Menu item removed");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-secondary">Menu Management</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            Add New Dish
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Input
              required
              placeholder="Dish Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="flex h-10 rounded-lg border border-gray-300 bg-white px-3 text-sm"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <Input
              required
              type="number"
              min={1}
              step="0.01"
              placeholder="Price (INR)"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              required
              placeholder="Image URL"
              value={image}
              onChange={(e) => setImage(e.target.value)}
            />
            <Input
              required
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={isVeg}
                  onChange={(e) => setIsVeg(e.target.checked)}
                />
                Vegetarian
              </label>
              <Button type="submit" className="ml-auto">
                Add Dish
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-xl border border-orange-100 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-orange-100 bg-orange-50/50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Dish</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-orange-50">
            {items.map((item) => (
              <tr key={item.id}>
                <td className="px-4 py-3 font-semibold text-secondary">{item.name}</td>
                <td className="px-4 py-3 text-gray-600">{item.category?.name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      item.isVeg ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {item.isVeg ? "Veg" : "Non-Veg"}
                  </span>
                </td>
                <td className="px-4 py-3 font-semibold">{formatINR(item.price)}</td>
                <td className="px-4 py-3">
                  <Button
                    size="sm"
                    variant={item.isAvailable ? "outline" : "destructive"}
                    onClick={() => toggleAvailability(item)}
                  >
                    {item.isAvailable ? "Available" : "Sold Out"}
                  </Button>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-gray-400 hover:text-danger"
                    onClick={() => handleDelete(item.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
