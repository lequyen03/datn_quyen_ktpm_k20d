import { useState, useMemo } from 'react';
import { useLocations } from '@/hooks/useLocations';
import { Button } from '@/components/common/Button';
import { ToggleSwitch } from '@/components/common/ToggleSwitch';
import { MapPin, Plus, Navigation, Target, Pencil, Globe } from 'lucide-react';
import { LocationModal } from '../modals/LocationModal';

export const LocationTab = () => {
  const { locations, updateLocation, isUpdating } = useLocations();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingLocation, setEditingLocation] = useState<any>(null);

  // 1. LOGIC SẮP XẾP: Địa điểm đang chạy lên đầu, ngưng hoạt động xuống cuối
  const sortedLocations = useMemo(() => {
    return [...locations].sort((a, b) => Number(b.is_active) - Number(a.is_active));
  }, [locations]);

  const handleEdit = (loc: any) => {
    setEditingLocation(loc);
    setIsModalOpen(true);
  };

  const handleAdd = () => {
    setEditingLocation(null);
    setIsModalOpen(true);
  };

  // 2. HÀM TOGGLE TRẠNG THÁI (Action nhanh)
  const handleToggleStatus = (loc: any) => {
    updateLocation({
      id: loc.id,
      payload: { ...loc, is_active: !loc.is_active }
    });
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex justify-between items-center">
        <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 uppercase flex items-center gap-2">
          <Navigation size={18} className="text-rose-500" /> Vị trí văn phòng / Chi nhánh
        </h2>
        <Button variant="primary" icon={Plus} size="sm" onClick={handleAdd}>Cấu hình tọa độ</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {sortedLocations.map((loc) => (
          <div 
            key={loc.id} 
            className={`flex flex-col sm:flex-row gap-5 p-4 bg-white dark:bg-slate-800/40 border rounded-[2rem] group transition-all duration-300 relative
              ${loc.is_active 
                ? 'border-slate-100 dark:border-white/5 hover:border-rose-500/30 hover:shadow-2xl hover:shadow-rose-500/5' 
                : 'border-slate-200/50 dark:border-white/5 opacity-60 grayscale shadow-none'
              }`}
          >
            {/* TAG TRẠNG THÁI KHI NGƯNG HOẠT ĐỘNG */}
            {!loc.is_active && (
              <span className="absolute bottom-4 right-3  px-3 py-1 bg-slate-200 dark:bg-white/10 text-slate-500 text-xs font-bold rounded-full uppercase z-10">
                Địa điểm này đã đóng cửa
              </span>
            )}

            {/* ICON ĐỊA ĐIỂM */}
            <div className={`w-16 h-16 rounded-3xl flex items-center justify-center shrink-0 transition-colors
              ${loc.is_active ? 'bg-rose-500/10 text-rose-500' : 'bg-slate-200 text-slate-400'}`}>
              <MapPin size={28} />
            </div>
            
            <div className="flex-1 min-w-0 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start">
                  <h4 className={`font-bold uppercase text-base truncate ${loc.is_active ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                    {loc.name}
                  </h4>
                  
                  {/* CỤM ACTION: SỬA + TOGGLE */}
                  <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button 
                      onClick={() => handleEdit(loc)} 
                      className={`p-2 rounded-xl transition-colors ${loc.is_active ? 'text-slate-400 hover:text-cyan-500 hover:bg-cyan-500/10' : 'hidden'}`}
                      title="Chỉnh sửa chi tiết"
                    >
                      <Pencil size={16} />
                    </button>
                    <ToggleSwitch 
                      checked={loc.is_active}
                      onChange={() => handleToggleStatus(loc)}
                      isLoading={isUpdating}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-full flex items-center gap-1.5 border transition-colors
                    ${loc.is_active 
                      ? 'bg-emerald-500/5 text-emerald-500 border-emerald-500/20' 
                      : 'bg-slate-100 text-slate-400 border-transparent'}`}>
                    <Target size={12} /> Bán kính chấm công = {loc.radius_meters}m
                  </span>
                  <p className="text-xs text-slate-500 truncate font-medium">{loc.address}</p>
                </div>
              </div>
              
              {/* TỌA ĐỘ PHONG CÁCH "TECH" */}
              <div className="mt-5 flex items-center gap-6 text-xs ">
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Globe size={12} className="text-rose-400" />
                  <span className="font-bold">LAT:</span> {loc.latitude}
                </div>
                <div className="flex items-center gap-1.5 text-slate-400">
                  <Globe size={12} className="text-cyan-400" />
                  <span className="font-bold">LNG:</span> {loc.longitude}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <LocationModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        initialData={editingLocation} 
      />
    </div>
  );
};