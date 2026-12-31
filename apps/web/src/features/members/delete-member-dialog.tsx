import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { api, getErrorMessage } from '@/lib/api-client';

export function DeleteMemberDialog({
  open,
  onOpenChange,
  member,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member: { id: string; memberId: string; fullName: string };
}) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: async () => {
      await api.delete(`/members/${member.id}`);
    },
    onSuccess: () => {
      // Every list and count the member appeared in. Their own profile is
      // left alone: refetching it would only answer "not found".
      for (const key of [
        ['members'],
        ['member-stats'],
        ['memberships-list'],
        ['membership-activity'],
        ['expiring'],
        ['command-search'],
        ['dashboard'],
        ['analytics'],
        ['plan-distribution'],
        ['attendance-current'],
        ['attendance-today'],
      ]) {
        void queryClient.invalidateQueries({ queryKey: key });
      }

      toast.success('Member deleted', {
        description: `${member.fullName} is no longer in your members.`,
      });
      navigate('/members', { replace: true });
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Delete this member?</DialogTitle>
          <DialogDescription>
            {member.fullName} · {member.memberId}
          </DialogDescription>
        </DialogHeader>

        <p className="mt-4 text-sm text-muted-foreground">
          They are removed from your member lists and their running membership
          is cancelled. Payments and receipts already recorded are kept for your
          accounts. You can&apos;t bring a member back from the app.
        </p>

        <DialogFooter className="mt-5">
          <Button
            type="button"
            variant="ghost"
            onClick={() => onOpenChange(false)}
          >
            Keep member
          </Button>
          <Button
            variant="destructive"
            onClick={() => mutation.mutate()}
            loading={mutation.isPending}
            loadingText="Deleting…"
          >
            <Trash2 />
            Delete member
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
