import { Badge } from '@/components/ui/badge';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type MockMetric = {
  label: string;
  value: string;
};

type MockRoutePageProps = {
  title: string;
  description: string;
  metrics: MockMetric[];
};

export function MockRoutePage({
  title,
  description,
  metrics,
}: MockRoutePageProps): React.ReactElement {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
      <section className="flex flex-col gap-3">
        <Badge variant="secondary" className="w-fit">
          MVP route
        </Badge>
        <div className="flex flex-col gap-2">
          <h2 className="font-heading text-3xl font-semibold tracking-tight md:text-4xl">
            {title}
          </h2>
          <p className="max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
            {description}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {metrics.map((metric) => (
          <Card key={metric.label} size="sm">
            <CardHeader>
              <CardDescription>{metric.label}</CardDescription>
              <CardTitle>{metric.value}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Mock data reserved for CRM workflows.</p>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
