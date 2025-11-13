"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { getAccounts, deleteAccount } from "@/lib/api";
import DataTable from "@/components/ui/data-table";
import AccountModal from "@/components/admin/account-modal";
import DeleteConfirmation from "@/components/ui/delete-confirmation";
import type { Account } from "@/lib/types";

export default function AccountsTable() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) {
      fetchAccounts();
    }
  }, [mounted]);

  const fetchAccounts = async () => {
    try {
      setLoading(true);
      const data = await getAccounts();
      // Ensure data is array and filter out invalid items with type guard
      const validAccounts = (Array.isArray(data) ? data : []).filter(
        (a): a is Account => a != null && typeof a.id === "string"
      );
      setAccounts(validAccounts);
    } catch (error) {
      console.error("Failed to fetch accounts:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to load accounts",
        variant: "destructive",
      });
      setAccounts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteAccount(deleteId);
      setAccounts(accounts.filter((a) => a.id !== deleteId));
      setDeleteId(null);
      toast({
        title: "Success",
        description: "Account deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to delete account",
        variant: "destructive",
      });
    }
  };

  const handleAddSuccess = async () => {
    setShowModal(false);
    setEditingAccount(null);
    await fetchAccounts();
    toast({
      title: "Success",
      description: editingAccount ? "Account updated" : "Account created",
    });
  };

  const filteredAccounts = accounts.filter((account) => {
    if (!account || !account.name || !account.email) return false;
    return (
      account.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      account.email.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-4">
        <Input
          placeholder="Search accounts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Button
          onClick={() => {
            setEditingAccount(null);
            setShowModal(true);
          }}
        >
          Add Account
        </Button>
      </div>

      {loading ? (
        <div className="text-center py-8">Loading...</div>
      ) : !mounted ? (
        <div className="text-center py-8">Loading...</div>
      ) : (
        <DataTable<Account>
          data={filteredAccounts}
          columns={[
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "role", label: "Role" },
          ]}
          actions={(account) => (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingAccount(account);
                  setShowModal(true);
                }}
              >
                Edit
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteId(account.id)}
              >
                Delete
              </Button>
            </div>
          )}
        />
      )}

      {showModal && (
        <AccountModal
          account={editingAccount}
          onClose={() => {
            setShowModal(false);
            setEditingAccount(null);
          }}
          onSuccess={handleAddSuccess}
        />
      )}

      {deleteId && (
        <DeleteConfirmation
          title="Delete Account"
          description="Are you sure you want to delete this account?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}
