"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import RecordCard from '@/components/RecordCard';

export default function Home() {
  const [records, setRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    // 检查用户登录状态
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
      
      if (user) {
        // 查询用户的记录
        const { data, error } = await supabase
          .from('records')
          .select('*')
          .order('event_time', { ascending: false });
        
        if (error) {
          console.error('查询记录失败:', error);
        } else {
          console.log('用户记录:', data);
          setRecords(data);
        }
      }
      
      setLoading(false);
    };

    checkUser();
  }, []);

  const handleLogin = () => {
    router.push('/auth');
  };

  const handleNewRecord = () => {
    if (user) {
      router.push('/record/new');
    } else {
      handleLogin();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">加载中...</h1>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100">
      {/* 导航栏 */}
      <nav className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">宝宝成长记录</h1>
            </div>
            <div className="flex items-center space-x-4">
              {user ? (
                <button
                  onClick={handleNewRecord}
                  className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
                >
                  新建记录
                </button>
              ) : (
                <button
                  onClick={handleLogin}
                  className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600"
                >
                  登录
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* 主要内容 */}
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">欢迎回来</h2>
          <p className="text-gray-600">记录宝宝成长的每一个瞬间</p>
        </div>

        {/* 记录列表 */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">最近记录</h3>
          
          {user ? (
            records.length > 0 ? (
              <div className="space-y-4">
                {records.map((record) => (
                  <RecordCard key={record.id} record={record} />
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">
                还没有记录，点击「新建记录」开始
              </p>
            )
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">请先登录查看您的记录</p>
              <button
                onClick={handleLogin}
                className="bg-blue-500 text-white px-6 py-2 rounded-md hover:bg-blue-600"
              >
                去登录
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
