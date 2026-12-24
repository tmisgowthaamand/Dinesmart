"use client";

import React, { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { Category } from "@/types";
import { menuService } from "@/services/menu.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function AdminCategoriesPage() {
  const { toast } = useToast();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const load = () => menuService.getCategories().then(setCategories).catch(() => {});

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await menuService.createCategory({ name, description });
      setName("");
      setDescription("");
      toast("Category created");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to create category", "error");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await menuService.deleteCategory(id);
      toast("Category deleted");
      load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to delete category", "error");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-secondary">Categories</h1>

      <Card>
        <CardHeader>
          <CardTitle>Create Category</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="flex flex-col gap-3 sm:flex-row">
            <Input
              required
              placeholder="Category Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              placeholder="Short description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <Button type="submit">Add Category</Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <Card key={cat.id}>
            <CardContent className="flex items-start justify-between p-5">
              <div>
                <h3 className="font-display text-base font-semibold text-secondary">{cat.name}</h3>
                <p className="mt-1 text-xs text-gray-500">{cat.description || "No description"}</p>
                <p className="mt-2 text-xs font-semibold text-primary">
                  {cat._count?.menuItems ?? 0} menu items
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-danger"
                onClick={() => handleDelete(cat.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
