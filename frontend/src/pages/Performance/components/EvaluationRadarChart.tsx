import React from 'react';
import { 
  Radar, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, Legend, Tooltip 
} from 'recharts';

interface Props {
  data: any[];
}

export const EvaluationRadarChart: React.FC<Props> = ({ data }) => {
  return (
    <div className="w-full h-[320px]">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
          <PolarGrid 
            stroke="#94a3b8" 
            strokeOpacity={0.1} 
            gridType="polygon"
          />
          <PolarAngleAxis 
            dataKey="subject" 
            tick={{ fill: '#64748b', fontSize: 12, fontWeight: 900 }} 
          />
          <PolarRadiusAxis 
            angle={90} 
            domain={[0, 10]} 
            tick={false}
            axisLine={false}
          />
          
          <Radar 
            name="TỰ ĐÁNH GIÁ" 
            dataKey="selfScore" 
            stroke="#06b6d4" 
            fill="#06b6d4" 
            fillOpacity={0.4} 
            strokeWidth={3}
            animationDuration={1500}
          />
          <Radar 
            name="QUẢN LÝ ĐÁNH GIÁ" 
            dataKey="managerScore" 
            stroke="#2563eb" 
            fill="#2563eb" 
            fillOpacity={0.4} 
            strokeWidth={3}
            animationDuration={1500}
          />
          
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'rgba(15, 23, 42, 0.9)', 
              backdropFilter: 'blur(10px)',
              borderRadius: '20px', 
              border: '1px solid rgba(255,255,255,0.1)', 
              boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
              color: '#fff',
              padding: '12px 20px'
            }}
            itemStyle={{ fontWeight: 'black', fontSize: '12px', textTransform: 'uppercase' }}
          />
          <Legend 
            verticalAlign="bottom" 
            height={36} 
            wrapperStyle={{ paddingTop: '30px', fontSize: '10px', fontWeight: '900' }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
};