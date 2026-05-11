import { useState, useEffect, useCallback } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import JobModal from '@/components/JobModal';
import Toast from '@/components/Toast';
import DashboardPage from '@/pages/DashboardPage';
import JobsPage from '@/pages/JobsPage';
import HistoryPage from '@/pages/HistoryPage';
import LogsPage from '@/pages/LogsPage';
import { getStatus, createJob, updateJob } from '@/utils/api';
import { showToast } from '@/components/Toast';
import type { Job } from '@/types';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/jobs': 'Tasks',
  '/history': 'History',
  '/logs': 'Logs',
};

/**
 * 主应用组件，包含整体布局和状态管理
 */
export default function App() {
  // 使用React Router的useLocation钩子获取当前路由信息
  const location = useLocation();
  // 侧边栏开关状态
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // 数据库连接状态
  const [dbStatus, setDbStatus] = useState('disconnected');
  // 模态框开关状态
  const [modalOpen, setModalOpen] = useState(false);
  // 当前编辑的任务信息
  const [editJob, setEditJob] = useState<Job | null>(null);

  // 根据当前路由路径设置页面标题
  const title = PAGE_TITLES[location.pathname] || 'CronMaster';

  const checkDb = useCallback(async () => {
    try { const res = await getStatus(); setDbStatus(res.data?.mongodb || 'disconnected'); }
    catch { setDbStatus('disconnected'); }
  }, []);

  useEffect(() => {
    checkDb();
    const iv = setInterval(checkDb, 10000);
    return () => clearInterval(iv);
  }, [checkDb]);

  const handleEdit = (job: Job) => { setEditJob(job); setModalOpen(true); };
  const handleNew = () => { setEditJob(null); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditJob(null); };

  const [refreshKey, setRefreshKey] = useState(0);

  const handleSubmit = async (data: Partial<Job>) => {
    if (editJob) {
      await updateJob(editJob._id, data);
      showToast('Task updated', 'success');
    } else {
      await createJob(data);
      showToast('Task created', 'success');
    }
    closeModal();
    setRefreshKey(k => k + 1);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary text-text-primary">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} dbStatus={dbStatus} />

      <main className="flex-1 flex flex-col min-w-0">
        <Header title={title} onMenuClick={() => setSidebarOpen(true)} onNewJob={handleNew} />

        <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<DashboardPage onEdit={handleEdit} onNew={handleNew} refreshKey={refreshKey} />} />
            <Route path="/jobs" element={<JobsPage onEdit={handleEdit} refreshKey={refreshKey} />} />
            <Route path="/history" element={<HistoryPage refreshKey={refreshKey} />} />
            <Route path="/logs" element={<LogsPage />} />
          </Routes>
        </div>
      </main>

      <JobModal isOpen={modalOpen} onClose={closeModal} onSubmit={handleSubmit} editJob={editJob} />
      <Toast />
    </div>
  );
}
