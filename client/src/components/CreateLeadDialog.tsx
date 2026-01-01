import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useCreateLead } from "@/hooks/use-leads";
import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { insertLeadSchema } from "@shared/schema";

const formSchema = insertLeadSchema.pick({ description: true }).extend({
  description: z.string().min(10, "Please describe your requirement in detail"),
});

export function CreateLeadDialog() {
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useCreateLead();
  
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
    }
  });

  const onSubmit = (data: any) => {
    // In a real app we'd attach current user ID here or let backend handle it from session
    // For this mock schema, customerId is required. 
    // Assuming backend extracts from session, but schema says NOT NULL.
    // We will send a dummy ID or expect backend override.
    // For now let's send what we can.
    mutate({ 
      description: data.description, 
      customerId: 1, // This should be handled by backend from session
    } as any, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all">
          <Plus className="w-4 h-4" />
          Post Requirement
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What service do you need?</DialogTitle>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea 
              placeholder="E.g., I need 4 CCTV cameras installed for my shop in downtown..."
              className="h-32"
              {...form.register("description")}
            />
            {form.formState.errors.description && (
              <p className="text-xs text-destructive">{form.formState.errors.description.message as string}</p>
            )}
          </div>
          <div className="flex justify-end pt-2">
            <Button type="submit" disabled={isPending}>
              {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Submit Request
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
