import { useState } from 'react';
import axios from 'axios';

export default function Admin() {
  const [cmd, setCmd] = useState('');
  const [output, setOutput] = useState([]);

  const runCmd = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('/admin/api/command', { command: cmd });
      setOutput([...output, `> ${cmd}`, JSON.stringify(res.data, null, 2)]);
      setCmd('');
    } catch (err) {
      setOutput([...output, `> ${cmd}`, err.toString()]);
    }
  };

  return (
    <div className="admin-terminal">
      <div className="terminal-output">
        {output.map((line, i) => <div key={i}>{line}</div>)}
      </div>
      <form onSubmit={runCmd}>
        <input className="terminal-input" value={cmd} onChange={e => setCmd(e.target.value)} placeholder="Enter command..." />
      </form>
    </div>
  );
}
