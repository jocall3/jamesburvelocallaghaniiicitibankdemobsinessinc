import React, { useEffect, useRef } from 'react';

// Placeholder for a charting library. In a real scenario, you'd import
// a specific library like Chart.js, D3, or Recharts.
// For this self-contained example, we'll simulate a basic chart rendering.
// If you were to use Chart.js, you'd typically install it:
// npm install chart.js @types/chart.js
// and then import it:
// import Chart from 'chart.js/auto';

interface ChartProps {
  type: 'bar' | 'line' | 'pie'; // Example chart types
  data: any; // Data structure depends on the charting library
  options?: any; // Chart configuration options
  width?: number;
  height?: number;
}

const Chart: React.FC<ChartProps> = ({ type, data, options, width = 400, height = 300 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartInstanceRef = useRef<any>(null); // To hold the chart instance

  useEffect(() => {
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        // Destroy previous chart instance if it exists
        if (chartInstanceRef.current) {
          // This part is specific to the charting library.
          // For Chart.js, it would be: chartInstanceRef.current.destroy();
          // For this placeholder, we'll just clear the canvas.
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        }

        // --- Placeholder Chart Rendering Logic ---
        // In a real implementation, you would instantiate your chosen charting library here.
        // Example with Chart.js (commented out):
        /*
        chartInstanceRef.current = new Chart(ctx, {
          type: type,
          data: data,
          options: options,
        });
        */

        // For this self-contained example, we'll simulate drawing something basic.
        // This is NOT a functional chart but demonstrates the lifecycle.
        ctx.fillStyle = 'lightblue';
        ctx.fillRect(50, 50, width - 100, height - 100);
        ctx.fillStyle = 'darkblue';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`Simulated ${type} Chart`, width / 2, height / 2);
        ctx.fillText('Data:', width / 2, height / 2 + 20);
        // You'd parse and render actual data here based on 'type' and 'data' props.
        // --- End Placeholder Logic ---

        // Store the chart instance for potential future updates or destruction
        // chartInstanceRef.current = ... // Assign the actual chart instance
      }
    }

    // Cleanup function to destroy the chart instance when the component unmounts
    return () => {
      if (chartInstanceRef.current) {
        // Specific cleanup for the charting library.
        // For Chart.js: chartInstanceRef.current.destroy();
        // For this placeholder, we don't have a complex instance to destroy.
        chartInstanceRef.current = null;
      }
    };
  }, [type, data, options, width, height]); // Re-render chart if these props change

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ display: 'block', margin: 'auto' }} // Basic styling
    />
  );
};

export default Chart;