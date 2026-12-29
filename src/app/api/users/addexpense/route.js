import connectToDB from "@/dbconfig/dbconfig";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import Expense from "@/models/expensemodel";
import Category from "@/models/categorymodel";
import Budget from "@/models/budgetmodel";

import verifyAndGetUserid from "@/helpers/verifyandgetUserid";
await connectToDB();

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;

    const TokenData = verifyAndGetUserid(token);
    const expenses = await Expense.find({
      createdBy: TokenData.id,
    })
      .populate("expenseCategory")
      .sort({ createdAt: -1 });

    return NextResponse.json(
      {
        message: "Expenses gathered",
        data: expenses,

        success: true,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log("error in backend from get api expense", error);
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized request signin" },
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        message: "Something went wrong while getting  the  Expenses",
      },
      { status: 500 },
    );
  }
}

export async function POST(req) {
  try {
    const reqBody = await req.json();

    const {
      expenseName,
      expenseAmount,
      description,
      isRecurring,
      recurrencePeriod,
      nextBillingDate,
      expenseCategory,
    } = reqBody;
    console.log("reqBody:", reqBody);

    //validate token
    const token = req.cookies.get("token")?.value;

    const TokenData = verifyAndGetUserid(token);

    if (!expenseName || !expenseAmount || !expenseCategory) {
      return NextResponse.json(
        { message: "Fill all the fields!!" },
        { status: 400 },
      );
    }

    const categoryName = expenseCategory.trim();

    let newCreatedCategory = await Category.findOne({
      categoryName: categoryName,
      createdBy: TokenData.id,
    });
    if (!newCreatedCategory) {
      newCreatedCategory = await Category.create({
        categoryName: categoryName,
        createdBy: TokenData.id,
      });
    }

    const newexpense = new Expense({
      expenseName,
      expenseAmount,
      description,
      isRecurring,
      recurrencePeriod: recurrencePeriod || undefined, // this is for the recurrencePeriod we gave enums in the model so a "" string is not a valid . if user gives take that or set it to undefined
      nextBillingDate,
      expenseCategory: newCreatedCategory._id,
      createdBy: TokenData.id,
    });
    //check remaining budget
    let foundBudgetCategory = await Budget.findOne({
      categoryName: categoryName,
      createdBy: TokenData.id,
    });
    //get all expenses till for that category to calculate remaining budget
    // const totalCategoryExpense = Expense.aggregate([
    //   {
    //     $match:{
    //       createdBy:TokenData.id,
    //     },
    //   },
    //   {
    //     $lookup:{
    //       from
    //     }
    //   }
    // ])
    const savedexpense = await newexpense.save();
    return NextResponse.json(
      {
        message: "Expense added succesfully",
        success: true,
        savedexpense,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("error in backend from Post api expense", error);
    if (error.message === "Unauthorized") {
      return NextResponse.json(
        { message: "Unauthorized request signin" },
        { status: 401 },
      );
    }
    return NextResponse.json(
      {
        message: "Something went wrong while adding a Expense",
      },
      { status: 500 },
    );
  }
}
