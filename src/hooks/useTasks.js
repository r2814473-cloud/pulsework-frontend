import { useCallback, useEffect, useState } from 'react';
import { taskService } from '../services/taskService';

export function useTasks() {
  const [tasks, setTasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [taskResult, activityResult] = await Promise.all([
        taskService.getTasks(),
        taskService.getActivity(),
      ]);
      setTasks(taskResult.tasks);
      setActivity(activityResult.activity);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.all([taskService.getTasks(), taskService.getActivity()])
      .then(([taskResult, activityResult]) => {
        if (active) {
          setTasks(taskResult.tasks);
          setActivity(activityResult.activity);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { tasks, activity, loading, error, refresh };
}
