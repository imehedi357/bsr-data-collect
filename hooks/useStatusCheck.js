"use client";

import { useAuth } from "@/context/AuthContext";
import { db } from "@/firebase/config";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";

export function useStatusCheck() {
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const checkUserStatus = async () => {
      if (!user) {
        router.push("/");
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, "users", user.uid));

        if (!userDoc.exists()) {
          router.push("/verify");
          return;
        }

        const userData = userDoc.data();

        if (userData.status === "submitted" || userData.status === "pending") {
          router.push("/pending");
        } else if (!userData.status || userData.status !== "approved") {
          router.push("/verify");
        }
      } catch (error) {
        console.error("Error checking user status:", error);
        toast.error("Error checking user status");
      }
    };

    checkUserStatus();
  }, [user, router]);
}
