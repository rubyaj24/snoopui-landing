'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
export function ThemeToggle(){
  const [dark,setDark]=useState(false);
  useEffect(()=>{setDark(document.documentElement.classList.contains('dark'))},[]);
  const toggle=()=>{const n=!dark;setDark(n);document.documentElement.classList.toggle('dark',n);try{localStorage.setItem('theme',n?'dark':'light')}catch{}};
  return <button type="button" onClick={toggle} aria-label={dark?'Switch to light mode':'Switch to dark mode'} className="text-link inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md">{dark?<Sun size={14}/>:<Moon size={14}/>}</button>;
}
