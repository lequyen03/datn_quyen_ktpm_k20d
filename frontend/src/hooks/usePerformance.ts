import { useState, useEffect, useCallback } from 'react';
import { performanceApi } from '@/api/performanceApi';
import type { ReviewCycle, PerformanceReview } from '@/types/performance';
import toast from 'react-hot-toast';

export const usePerformance = () => {
  const [cycles, setCycles] = useState<ReviewCycle[]>([]);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCycles = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await performanceApi.getCycles();
      setCycles(data);
    } catch (error: any) {
      console.error('Error fetching cycles:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchReviews = useCallback(async (cycleId: number) => {
    setIsLoading(true);
    try {
      const data = await performanceApi.getReviews(cycleId);
      setReviews(data);
    } catch (error: any) {
      console.error('Error fetching reviews:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const createCycle = async (data: any) => {
    try {
      await performanceApi.createCycle(data);
      toast.success("Tạo kỳ đánh giá thành công");
      await fetchCycles();
      return true;
    } catch (error: any) {
      console.error('Error creating cycle:', error);
      return false;
    }
  };

  const updateReview = async (reviewId: number, data: any) => {
    try {
      await performanceApi.updateReview(reviewId, data);
      toast.success("Cập nhật đánh giá thành công");
      return true;
    } catch (error: any) {
      console.error('Error updating review:', error);
      return false;
    }
  };

  const fetchReviewStats = useCallback(async (userId: number, startDate: string, endDate: string) => {
    try {
      return await performanceApi.getReviewStats(userId, startDate, endDate);
    } catch (error: any) {
      console.error('Error fetching review stats:', error);
      return null;
    }
  }, []);

  useEffect(() => {
    fetchCycles();
  }, [fetchCycles]);

  return {
    cycles,
    reviews,
    isLoading,
    fetchCycles,
    fetchReviews,
    createCycle,
    updateReview,
    fetchReviewStats
  };
};