import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWeatherProvider } from '@/hooks/useWeatherProvider';
import { Cloud } from 'lucide-react';

export function WeatherProviderSelector() {
  const { provider, setProvider, providers } = useWeatherProvider();

  return (
    <div className="flex items-center gap-2">
      <Cloud className="h-4 w-4 text-muted-foreground" />
      <Select value={provider} onValueChange={setProvider}>
        <SelectTrigger className="w-[180px] h-9">
          <SelectValue placeholder="Select provider" />
        </SelectTrigger>
        <SelectContent>
          {providers.map((p) => (
            <SelectItem key={p.id} value={p.id}>
              {p.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
