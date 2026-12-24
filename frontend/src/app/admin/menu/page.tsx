"use client";

import React, { useEffect, useState } from "react";
import { Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { Category, MenuItem } from "@/types";
import { menuService } from "@/services/menu.service";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SmoothImage } from "@/components/ui/smooth-image";
import { useToast } from "@/components/ui/toast";

function compressImageToDataUrl(file: File, maxWidth = 640): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file"));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function AdminMenuPage() {
  const { toast } = useToast();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Create form state
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(
    "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80"
  );
  const [isVeg, setIsVeg] = useState(true);

  // Edit modal state
  const [editing, setEditing] = useState<MenuItem | null>(null);
  const [editName, setEditName] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editIsVeg, setEditIsVeg] = useState(true);
  const [editIsAvailable, setEditIsAvailable] = useState(true);
  const [savingEdit, setSavingEdit] = useState(false);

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

  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    onResult: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      onResult(dataUrl);
      toast("Image uploaded and ready to save");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Could not process image", "error");
    }
  };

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

  const openEdit = (item: MenuItem) => {
    setEditing(item);
    setEditName(item.name);
    setEditCategoryId(item.categoryId);
    setEditPrice(String(item.price));
    setEditDescription(item.description);
    setEditImage(item.image);
    setEditIsVeg(item.isVeg);
    setEditIsAvailable(item.isAvailable);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      await menuService.updateMenuItem(editing.id, {
        name: editName,
        categoryId: editCategoryId,
        price: Number(editPrice),
        description: editDescription,
        image: editImage,
        isVeg: editIsVeg,
        isAvailable: editIsAvailable,
      });
      toast(`${editName} updated in database`);
      setEditing(null);
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSavingEdit(false);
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

      {/* Add New Dish */}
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

            <div className="flex items-center gap-2 sm:col-span-2 lg:col-span-2">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-orange-100">
                <SmoothImage src={image} alt="Preview" widthHint={120} />
              </div>
              <Input
                required
                placeholder="Image URL or upload file"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              />
              <label className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 text-xs font-semibold text-primary hover:bg-orange-100">
                <Upload className="h-3.5 w-3.5" />
                Upload
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, setImage)}
                />
              </label>
            </div>

            <Input
              required
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex items-center gap-4 sm:col-span-2 lg:col-span-3">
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

      {/* Edit Dish Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-orange-100 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-secondary">
                Edit Dish — {editing.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-orange-50 hover:text-secondary"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-orange-100">
                  <SmoothImage src={editImage} alt={editName} widthHint={200} />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="block text-xs font-semibold text-gray-600">
                    Image URL or Upload New Image
                  </label>
                  <Input
                    required
                    value={editImage}
                    onChange={(e) => setEditImage(e.target.value)}
                    placeholder="https://..."
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-primary hover:bg-orange-100">
                    <Upload className="h-3.5 w-3.5" />
                    Upload Image File
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleFileUpload(e, setEditImage)}
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Dish Name
                  </label>
                  <Input
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-600">
                    Price (INR)
                  </label>
                  <Input
                    required
                    type="number"
                    min={1}
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">Category</label>
                <select
                  value={editCategoryId}
                  onChange={(e) => setEditCategoryId(e.target.value)}
                  className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-600">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-secondary focus:border-primary focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5">
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editIsVeg}
                    onChange={(e) => setEditIsVeg(e.target.checked)}
                  />
                  Vegetarian
                </label>
                <label className="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={editIsAvailable}
                    onChange={(e) => setEditIsAvailable(e.target.checked)}
                  />
                  Available
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dish List Table */}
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
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-orange-100">
                      <SmoothImage src={item.image} alt={item.name} widthHint={120} />
                    </div>
                    <span className="font-semibold text-secondary">{item.name}</span>
                  </div>
                </td>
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
                  <div className="inline-flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-gray-500 hover:text-primary"
                      onClick={() => openEdit(item)}
                      title="Edit dish & image"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="text-gray-400 hover:text-danger"
                      onClick={() => handleDelete(item.id)}
                      title="Delete dish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
