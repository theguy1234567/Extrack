"use client";

import { useState, useEffect } from "react";
import axios from "axios";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { DollarSign } from "lucide-react";

export default function AddExpenseModal({ refreshExpenses }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [form, setForm] = useState({
    expenseName: "",
    expenseAmount: "",
    expenseCategory: "",
    description: "",
    isRecurring: false,
    recurrencePeriod: "",
    nextBillingDate: "",
  });
  useEffect(() => {
    async function getCategories() {
      try {
        const res = await axios.get("/api/users/getcategories");

        setCategories(res.data.data);
      } catch (err) {
        console.log(err);
      }
    }

    getCategories();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  async function submit(e) {
    e.preventDefault();

    setLoading(true);

    try {
      await axios.post("/api/users/addexpense", form);

      refreshExpenses?.();

      setOpen(false);

      setForm({
        expenseName: "",
        expenseAmount: "",
        expenseCategory: "",
        description: "",
        isRecurring: false,
        recurrencePeriod: "",
        nextBillingDate: "",
      });
    } finally {
      setLoading(false);
    }
  }
  const filteredCategories = categories.filter((category) =>
    category.categoryName
      .toLowerCase()
      .includes(form.expenseCategory.toLowerCase()),
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <DollarSign />
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl rounded-3xl border-0 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Add New Expense
          </DialogTitle>

          <DialogDescription>
            Record every expense to keep your finances organized.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-6 mt-5">
          <div>
            <label className="text-sm font-medium">Expense Name</label>

            <Input
              name="expenseName"
              value={form.expenseName}
              onChange={handleChange}
              placeholder="Netflix Subscription"
              className="mt-2 h-11"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Amount</label>

              <Input
                type="number"
                name="expenseAmount"
                value={form.expenseAmount}
                onChange={handleChange}
                placeholder="499"
                className="mt-2 h-11"
              />
            </div>

            <div>
              <label className="text-sm font-medium">Category</label>

              <Input
                name="expenseCategory"
                value={form.expenseCategory}
                placeholder="Food"
                autoComplete="off"
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 150);
                }}
                onChange={(e) => {
                  handleChange(e);
                  setShowSuggestions(true);
                }}
              />
              {showSuggestions &&
                form.expenseCategory &&
                filteredCategories.length > 0 && (
                  <div className="absolute z-50 mt-1 w-full rounded-lg border bg-white shadow-lg overflow-hidden">
                    {filteredCategories.map((category) => (
                      <button
                        key={category._id}
                        type="button"
                        onClick={() => {
                          setForm((prev) => ({
                            ...prev,
                            expenseCategory: category.categoryName,
                          }));

                          setShowSuggestions(false);
                        }}
                        className="w-full px-4 py-2 text-left hover:bg-gray-100 transition"
                      >
                        {category.categoryName}
                      </button>
                    ))}
                    {showSuggestions &&
                      form.expenseCategory &&
                      filteredCategories.length === 0 && (
                        <div className="absolute z-50 mt-1 w-full rounded-lg border bg-white shadow-lg p-3 text-sm text-gray-500">
                          Press{" "}
                          <span className="font-semibold">Add Expense</span> to
                          create "{form.expenseCategory}"
                        </div>
                      )}
                  </div>
                )}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Description</label>

            <Textarea
              rows={3}
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Optional..."
              className="resize-none mt-2"
            />
          </div>

          <div className="flex items-center gap-3">
            <Checkbox
              checked={form.isRecurring}
              onCheckedChange={(checked) =>
                setForm({
                  ...form,
                  isRecurring: checked,
                })
              }
            />

            <span className="text-sm">This is a recurring expense</span>
          </div>

          {form.isRecurring && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Billing Period</label>

                <select
                  name="recurrencePeriod"
                  value={form.recurrencePeriod}
                  onChange={handleChange}
                  className="w-full mt-2 h-11 rounded-md border px-3"
                >
                  <option value="">Select</option>

                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Next Billing</label>

                <Input
                  type="date"
                  name="nextBillingDate"
                  value={form.nextBillingDate}
                  onChange={handleChange}
                  className="mt-2 h-11"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3">
            <Button
              variant="outline"
              type="button"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>

            <Button disabled={loading} type="submit" className="px-7">
              {loading ? "Adding..." : "Add Expense"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
