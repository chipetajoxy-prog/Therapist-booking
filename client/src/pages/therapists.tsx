import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit, Phone, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { Therapist, InsertTherapist } from "@shared/schema";

export default function Therapists() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTherapist, setEditingTherapist] = useState<Therapist | null>(null);
  const [form, setForm] = useState<InsertTherapist>({
    name: "",
    specialty: "",
    email: "",
    phone: "",
    avatar: "",
    isActive: 1,
  });

  const { data: therapists, isLoading } = useQuery<Therapist[]>({
    queryKey: ["/api/therapists"],
  });

  const createTherapistMutation = useMutation({
    mutationFn: async (therapist: InsertTherapist) => {
      const response = await apiRequest("POST", "/api/therapists", therapist);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Therapist added successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/therapists"] });
      setIsAddModalOpen(false);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add therapist",
        variant: "destructive",
      });
    },
  });

  const updateTherapistMutation = useMutation({
    mutationFn: async ({ id, therapist }: { id: string; therapist: Partial<InsertTherapist> }) => {
      const response = await apiRequest("PUT", `/api/therapists/${id}`, therapist);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Therapist updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/therapists"] });
      setEditingTherapist(null);
      resetForm();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update therapist",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setForm({
      name: "",
      specialty: "",
      email: "",
      phone: "",
      avatar: "",
      isActive: 1,
    });
  };

  const handleEdit = (therapist: Therapist) => {
    setEditingTherapist(therapist);
    setForm({
      name: therapist.name,
      specialty: therapist.specialty,
      email: therapist.email,
      phone: therapist.phone,
      avatar: therapist.avatar || "",
      isActive: therapist.isActive,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingTherapist) {
      updateTherapistMutation.mutate({
        id: editingTherapist.id,
        therapist: form,
      });
    } else {
      createTherapistMutation.mutate(form);
    }
  };

  const handleClose = () => {
    setIsAddModalOpen(false);
    setEditingTherapist(null);
    resetForm();
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900" data-testid="page-title">
            Therapist Management
          </h1>
          <p className="text-gray-600" data-testid="page-description">
            Manage therapist profiles and specialties
          </p>
        </div>

        <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-therapist">
              <Plus className="w-4 h-4 mr-2" />
              Add Therapist
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="therapist-modal">
            <DialogHeader>
              <DialogTitle>
                {editingTherapist ? "Edit Therapist" : "Add New Therapist"}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Dr. John Smith"
                  required
                  data-testid="input-name"
                />
              </div>

              <div>
                <Label htmlFor="specialty">Specialty *</Label>
                <Input
                  id="specialty"
                  value={form.specialty}
                  onChange={(e) => setForm(prev => ({ ...prev, specialty: e.target.value }))}
                  placeholder="Physical Therapy"
                  required
                  data-testid="input-specialty"
                />
              </div>

              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                  placeholder="john.smith@therapy.com"
                  required
                  data-testid="input-email"
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="(555) 123-4567"
                  required
                  data-testid="input-phone"
                />
              </div>

              <div>
                <Label htmlFor="avatar">Avatar URL</Label>
                <Input
                  id="avatar"
                  type="url"
                  value={form.avatar || ""}
                  onChange={(e) => setForm(prev => ({ ...prev, avatar: e.target.value }))}
                  placeholder="https://example.com/avatar.jpg"
                  data-testid="input-avatar"
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={handleClose} data-testid="button-cancel">
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createTherapistMutation.isPending || updateTherapistMutation.isPending}
                  data-testid="button-save"
                >
                  {editingTherapist ? "Update" : "Add"} Therapist
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {therapists?.map((therapist) => (
          <Card key={therapist.id} className="hover:shadow-md transition-shadow" data-testid={`therapist-card-${therapist.id}`}>
            <CardHeader className="pb-4">
              <div className="flex items-center space-x-4">
                <Avatar className="w-16 h-16">
                  <AvatarImage src={therapist.avatar || ""} alt={therapist.name} />
                  <AvatarFallback>{therapist.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-lg" data-testid={`therapist-name-${therapist.id}`}>
                    {therapist.name}
                  </CardTitle>
                  <p className="text-sm text-muted" data-testid={`therapist-specialty-${therapist.id}`}>
                    {therapist.specialty}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleEdit(therapist)}
                  data-testid={`button-edit-${therapist.id}`}
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-2">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4" />
                  <span data-testid={`therapist-email-${therapist.id}`}>{therapist.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span data-testid={`therapist-phone-${therapist.id}`}>{therapist.phone}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {(!therapists || therapists.length === 0) && (
        <div className="text-center py-12">
          <div className="text-gray-500 text-lg mb-4" data-testid="empty-state">
            No therapists found
          </div>
          <p className="text-gray-400">Add your first therapist to get started</p>
        </div>
      )}

      {/* Edit Modal */}
      <Dialog open={!!editingTherapist} onOpenChange={() => setEditingTherapist(null)}>
        <DialogContent data-testid="edit-therapist-modal">
          <DialogHeader>
            <DialogTitle>Edit Therapist</DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Name *</Label>
              <Input
                id="edit-name"
                value={form.name}
                onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Dr. John Smith"
                required
                data-testid="edit-input-name"
              />
            </div>

            <div>
              <Label htmlFor="edit-specialty">Specialty *</Label>
              <Input
                id="edit-specialty"
                value={form.specialty}
                onChange={(e) => setForm(prev => ({ ...prev, specialty: e.target.value }))}
                placeholder="Physical Therapy"
                required
                data-testid="edit-input-specialty"
              />
            </div>

            <div>
              <Label htmlFor="edit-email">Email *</Label>
              <Input
                id="edit-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm(prev => ({ ...prev, email: e.target.value }))}
                placeholder="john.smith@therapy.com"
                required
                data-testid="edit-input-email"
              />
            </div>

            <div>
              <Label htmlFor="edit-phone">Phone *</Label>
              <Input
                id="edit-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="(555) 123-4567"
                required
                data-testid="edit-input-phone"
              />
            </div>

            <div>
              <Label htmlFor="edit-avatar">Avatar URL</Label>
              <Input
                id="edit-avatar"
                type="url"
                value={form.avatar || ""}
                onChange={(e) => setForm(prev => ({ ...prev, avatar: e.target.value }))}
                placeholder="https://example.com/avatar.jpg"
                data-testid="edit-input-avatar"
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={handleClose} data-testid="edit-button-cancel">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={updateTherapistMutation.isPending}
                data-testid="edit-button-save"
              >
                Update Therapist
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
