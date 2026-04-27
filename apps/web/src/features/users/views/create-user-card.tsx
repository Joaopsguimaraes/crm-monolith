import { formatDistanceToNow } from 'date-fns';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useCreateUserViewModel } from '../view-model/use-create-user-view-model';

export function CreateUserCard(): React.ReactElement {
  const vm = useCreateUserViewModel();
  const { register, formState } = vm.form;

  return (
    <Card className="overflow-hidden border-foreground/10 bg-card/90 backdrop-blur">
      <CardHeader className="border-b bg-muted/40">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-primary/10 p-3 text-primary">
            <UserPlus className="h-5 w-5" />
          </div>
          <div>
            <CardTitle>Create first user</CardTitle>
            <CardDescription>
              Example flow wired through MVVM, Zod, Query and the API.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-5 pt-6">
        <form
          className="space-y-4"
          onSubmit={(event) => {
            void vm.submit(event);
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input id="name" placeholder="Ada Lovelace" {...register('name')} />
            {formState.errors.name ? (
              <p className="text-sm text-destructive">{formState.errors.name.message}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" placeholder="ada@example.com" type="email" {...register('email')} />
            {formState.errors.email ? (
              <p className="text-sm text-destructive">{formState.errors.email.message}</p>
            ) : null}
          </div>

          <Button className="w-full" disabled={vm.isSubmitting} type="submit">
            {vm.isSubmitting ? 'Creating...' : 'Create user'}
          </Button>
        </form>

        {vm.error ? (
          <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
            {vm.error.message}
          </div>
        ) : null}

        {vm.createdUser ? (
          <div className="rounded-md border bg-muted/50 p-4 text-sm">
            <p className="font-semibold">{vm.createdUser.name}</p>
            <p className="text-muted-foreground">{vm.createdUser.email}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              Created {formatDistanceToNow(new Date(vm.createdUser.createdAt), { addSuffix: true })}
            </p>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
