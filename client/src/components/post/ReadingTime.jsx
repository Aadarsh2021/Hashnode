import React from 'react';
import { Clock } from 'lucide-react';

const ReadingTime = ({ minutes = 1 }) => {
  return (
    <span className="post-card-reading-time">
      <Clock size={12} />
      <span>{minutes} min read</span>
    </span>
  );
};

export default ReadingTime;
