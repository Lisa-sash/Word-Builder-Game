import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertPlayer, type BuyLetterRequest, type DiscoverWordRequest, type Player } from "@shared/schema";

export function usePlayer(name: string) {
  return useQuery({
    queryKey: [api.players.get.path, name],
    queryFn: async () => {
      const url = buildUrl(api.players.get.path, { name });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('Failed to fetch player');
      return api.players.get.responses[200].parse(await res.json());
    },
    enabled: !!name,
  });
}

export function useCreateOrGetPlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertPlayer) => {
      const validated = api.players.createOrGet.input.parse(data);
      const res = await fetch(api.players.createOrGet.path, {
        method: api.players.createOrGet.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error('Failed to start game');
      }
      // Can return 200 or 201
      if (res.status === 201) return api.players.createOrGet.responses[201].parse(await res.json());
      return api.players.createOrGet.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.players.get.path, data.name], data);
    },
  });
}

export function useBuyLetter(name: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: BuyLetterRequest) => {
      const validated = api.players.buyLetter.input.parse(data);
      const url = buildUrl(api.players.buyLetter.path, { name });
      const res = await fetch(url, {
        method: api.players.buyLetter.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.players.buyLetter.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to buy letter');
      }
      return api.players.buyLetter.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.players.get.path, name], data);
    },
  });
}

export function useDiscoverWord(name: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: DiscoverWordRequest) => {
      const validated = api.players.discoverWord.input.parse(data);
      const url = buildUrl(api.players.discoverWord.path, { name });
      const res = await fetch(url, {
        method: api.players.discoverWord.method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validated),
        credentials: "include",
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          const error = api.players.discoverWord.responses[400].parse(await res.json());
          throw new Error(error.message);
        }
        throw new Error('Failed to check word');
      }
      return api.players.discoverWord.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.setQueryData([api.players.get.path, name], data);
    },
  });
}
