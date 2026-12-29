"use client";
import Link from "next/link";
import { BanknoteArrowUp, DollarSign, Plus, User, User2 } from "lucide-react";
import useUser from "@/context/UserContext";
import AddExpenseModal from "./PopUpModels/addExpenseModal";

export default function Toolbar() {
  const { user } = useUser();
  return (
    <>
      <div className="bg-white flex items-center justify-between  h-20 px-5 rounded-2xl">
        <div className="bg-gray-400/20 px-3 py-2 rounded-full font-sans ">
          <h1 className="text-2xl">Welcome Back {user?.username || "user"}</h1>
          <p className="text-[10px]">Manage all you expense with ease</p>
        </div>

        <div className="flex gap-10  items-center justify-between ">
          <div className="flex gap-3 bg-gray-300/30 px-3 py-2 rounded-full">
            <div className="bg-red-50 shadow-sm rounded-full w-20 flex items-center justify-center h-10 font-sans font-bold  hover:bg-white transition-all duration-100 ease-in-out ">
              <AddExpenseModal />
            </div>

            <div className="bg-red-200 shadow-sm rounded-full w-20 flex items-center justify-center h-10 font-sans font-bold hover:bg-white transition-all duration-100 ease-in-out">
              <Link href={"/profile/incomepage"}>
                <BanknoteArrowUp />
              </Link>
            </div>
          </div>

          <div className="bg-gray-400 rounded-full w-10 flex items-center justify-center h-10 font-sans font-bold">
            <User />
          </div>
        </div>
      </div>
    </>
  );
}
