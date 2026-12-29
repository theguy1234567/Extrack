"use client";

import AddBudgetModal from "@/components/PopUpModels/addbudgetModal";
import axios from "axios";
import React, { useEffect, useState } from "react";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function Budgets() {
  const [budgets, setBudgets] = useState([]);

  useEffect(() => {
    handleGetBudgets();
  }, []);

  async function handleGetBudgets() {
    try {
      const res = await axios.get("/api/users/addbudget", {
        withCredentials: true,
      });

      console.log(res.data);
      setBudgets(res.data.data);
    } catch (error) {
      console.log(error.response?.data?.message || "Something went wrong");
    }
  }

  return (
    <div className="h-full">
      <AddBudgetModal />

      <Table>
        <TableCaption>A list of your budgets.</TableCaption>

        <TableHeader>
          <TableRow>
            <TableHead>Category</TableHead>
            <TableHead>Period</TableHead>
            <TableHead>Start Date</TableHead>
            <TableHead>End Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Amount</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {budgets.map((budget) => (
            <TableRow key={budget._id}>
              <TableCell className="font-medium">
                {budget.budgetCategory?.categoryName}
              </TableCell>

              <TableCell className="capitalize">{budget.periodType}</TableCell>

              <TableCell>
                {new Date(budget.startDate).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </TableCell>

              <TableCell>
                {new Date(budget.endDate).toLocaleDateString("en-US", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </TableCell>

              <TableCell className="capitalize">{budget.status}</TableCell>

              <TableCell className="text-right">
                ₹{budget.budgetAmount}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default Budgets;
