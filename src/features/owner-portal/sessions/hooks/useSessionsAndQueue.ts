import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/services/queryKeys';
import {
  queueService,
  sessionService,
} from '@/features/owner-portal/sessions/services/session.service';

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions.all,
    queryFn: () => sessionService.getSessions(),
  });
}

export function useActiveSession() {
  return useQuery({
    queryKey: queryKeys.sessions.active,
    queryFn: () => sessionService.getActiveSession(),
  });
}

export function useUserQueue() {
  return useQuery({
    queryKey: queryKeys.queue.all,
    queryFn: () => queueService.getUserQueue(),
  });
}

function useInvalidateSessionEcosystem() {
  const queryClient = useQueryClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.sessions.active }),
      queryClient.invalidateQueries({ queryKey: queryKeys.queue.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.stations.all }),
      queryClient.invalidateQueries({ queryKey: ['billing'] }),
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] }),
    ]);
  };
}

export function useCreateSession() {
  const invalidate = useInvalidateSessionEcosystem();
  return useMutation({
    mutationFn: sessionService.createSession,
    onSuccess: invalidate,
  });
}

export function useSessionAction() {
  const invalidate = useInvalidateSessionEcosystem();
  return {
    start: useMutation({
      mutationFn: sessionService.startSession,
      onSuccess: invalidate,
    }),
    pause: useMutation({
      mutationFn: sessionService.pauseSession,
      onSuccess: invalidate,
    }),
    resume: useMutation({
      mutationFn: sessionService.resumeSession,
      onSuccess: invalidate,
    }),
    tick: useMutation({
      mutationFn: sessionService.tickSimulation,
      onSuccess: invalidate,
    }),
    complete: useMutation({
      mutationFn: sessionService.completeSession,
      onSuccess: invalidate,
    }),
    cancel: useMutation({
      mutationFn: sessionService.cancelSession,
      onSuccess: invalidate,
    }),
  };
}

export function useQueueMutations() {
  const invalidate = useInvalidateSessionEcosystem();
  return {
    join: useMutation({
      mutationFn: queueService.joinQueue,
      onSuccess: invalidate,
    }),
    cancel: useMutation({
      mutationFn: queueService.cancelQueue,
      onSuccess: invalidate,
    }),
    startFromQueue: useMutation({
      mutationFn: queueService.startSessionFromQueue,
      onSuccess: invalidate,
    }),
  };
}

