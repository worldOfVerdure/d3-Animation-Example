'use client';

import React, { useEffect, useRef } from 'react';
import { Container } from '@mui/material';
import { forceCenter, forceManyBody, forceSimulation } from 'd3-force';

export default function Simulation() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<any>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // size canvas (consider devicePixelRatio for crisp rendering)
    const dpr = window.devicePixelRatio || 1;
    const width = 800;
    const height = 600;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d')!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); // scale drawing to account for dpr

    // create nodes with initial positions
    const nodes = Array.from({ length: 100 }, (_, i) => ({
      id: i,
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0,
      vy: 0,
    }));

    // draw frame
    function ticked() {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(100,150,255,0.9)';
      for (const n of nodes) {
        // ensure x/y exist (d3 will set these)
        const x = typeof n.x === 'number' ? n.x : width / 2;
        const y = typeof n.y === 'number' ? n.y : height / 2;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // create simulation
    const sim = forceSimulation(nodes)
      .force('charge', forceManyBody().strength(-8)) // repulsion
      .force('center', forceCenter(width / 2, height / 2))
      .on('tick', ticked);

    simRef.current = sim;

    // cleanup on unmount
    return () => {
      sim.stop();
      simRef.current = null;
    };
  }, []); // run once on mount

  return (
    <Container maxWidth="xxl">
      <canvas ref={canvasRef} />
    </Container>
  );
}
