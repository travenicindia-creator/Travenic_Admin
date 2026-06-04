'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminAILog } from '@/services/admin.service';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { 
  Sparkles, 
  Search, 
  Clock, 
  Cpu, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  Calendar, 
  Database,
  BarChart,
  User,
  ExternalLink,
  MessageSquare,
  Compass
} from 'lucide-react';

export default function AILogsPage() {
  const [logs, setLogs] = useState<AdminAILog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modelFilter, setModelFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedLog, setSelectedLog] = useState<AdminAILog | null>(null);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const data = await adminService.getAILogs();
      setLogs(Array.isArray(data) ? data : []);
    } catch (error) {
      toast.error('Failed to retrieve AI telemetry logs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  // Compute analytics metrics
  const totalCalls = logs.length;
  const successfulCalls = logs.filter(l => l.success).length;
  const successRate = totalCalls > 0 ? ((successfulCalls / totalCalls) * 100).toFixed(1) : '100';
  
  const avgLatency = totalCalls > 0 
    ? (logs.reduce((acc, curr) => acc + curr.latencyMs, 0) / totalCalls).toFixed(0) 
    : '0';

  const totalTokens = logs.reduce((acc, curr) => acc + curr.promptTokens + curr.outputTokens, 0);

  // Filters
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.userId.toLowerCase().includes(search.toLowerCase()) || 
      (log.errorMessage && log.errorMessage.toLowerCase().includes(search.toLowerCase())) ||
      (log.parameters && JSON.stringify(log.parameters).toLowerCase().includes(search.toLowerCase()));

    const matchesModel = modelFilter === 'all' || log.model.includes(modelFilter);
    const matchesStatus = 
      statusFilter === 'all' || 
      (statusFilter === 'success' && log.success) || 
      (statusFilter === 'failed' && !log.success);

    return matchesSearch && matchesModel && matchesStatus;
  });

  // Extract unique models for filter dropdown
  const uniqueModels = Array.from(new Set(logs.map(l => {
    const parts = l.model.split('/');
    return parts[parts.length - 1];
  })));

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary animate-pulse" />
            AI Telemetry <span className="text-primary italic">Logs</span>
          </h1>
          <p className="text-muted-foreground text-sm font-medium">
            Monitor real-time Groq prompt telemetry, token rates, and Voyager AI chat logs.
          </p>
        </div>
        <Button 
          onClick={fetchLogs} 
          disabled={loading}
          variant="outline"
          className="h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-[10px] bg-accent/5 hover:bg-accent/10 border-none shadow-none"
        >
          Refresh Telemetry
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none bg-accent/5 shadow-none rounded-3xl">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Total AI Invocations</span>
          </CardHeader>
          <CardContent className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-foreground">{totalCalls}</div>
            <span className="text-xs text-muted-foreground font-semibold">calls logged</span>
          </CardContent>
        </Card>

        <Card className="border-none bg-accent/5 shadow-none rounded-3xl">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Average Latency</span>
          </CardHeader>
          <CardContent className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-foreground">{avgLatency}</div>
            <span className="text-xs text-muted-foreground font-semibold">ms / request</span>
          </CardContent>
        </Card>

        <Card className="border-none bg-accent/5 shadow-none rounded-3xl">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Success Rate</span>
          </CardHeader>
          <CardContent className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-emerald-500">{successRate}%</div>
            <span className="text-xs text-muted-foreground font-semibold">uptime stable</span>
          </CardContent>
        </Card>

        <Card className="border-none bg-accent/5 shadow-none rounded-3xl">
          <CardHeader className="pb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/50">Total Tokens Consumed</span>
          </CardHeader>
          <CardContent className="flex items-baseline gap-2">
            <div className="text-3xl font-black text-primary">{(totalTokens / 1000).toFixed(1)}k</div>
            <span className="text-xs text-muted-foreground font-semibold">tokens loaded</span>
          </CardContent>
        </Card>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-accent/5 p-4 rounded-3xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/30" />
          <Input 
            placeholder="Search prompt messages or user IDs..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11 h-12 bg-background border-none shadow-none font-medium rounded-2xl"
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <select 
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            className="h-12 px-4 rounded-2xl bg-background border-none text-xs font-bold text-muted-foreground focus:ring-1 focus:ring-primary outline-none"
          >
            <option value="all">All Models</option>
            {uniqueModels.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select 
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-12 px-4 rounded-2xl bg-background border-none text-xs font-bold text-muted-foreground focus:ring-1 focus:ring-primary outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="success">Success Only</option>
            <option value="failed">Failed Only</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <Card className="border-none bg-accent/5 shadow-none rounded-[2rem] overflow-hidden">
        <CardContent className="p-0">
          {loading ? (
            <div className="p-20 text-center space-y-4 animate-pulse">
              <Database className="h-12 w-12 text-primary/20 mx-auto animate-bounce" />
              <p className="text-xs text-muted-foreground font-semibold">Streaming real-time telemetry log buffers...</p>
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-20 text-center space-y-4">
              <Database className="h-12 w-12 text-muted-foreground/10 mx-auto" />
              <p className="text-muted-foreground font-black text-lg opacity-40">No telemetry logs match current filters.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border/40 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/60 bg-black/[0.01]">
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Model</th>
                    <th className="px-6 py-4">Prompt Description</th>
                    <th className="px-6 py-4 text-right">Latency</th>
                    <th className="px-6 py-4 text-right">Tokens</th>
                    <th className="px-6 py-4 text-right">Timestamp</th>
                    <th className="px-6 py-4"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/20 text-xs">
                  {filteredLogs.map((log) => {
                    // Extract readable information
                    const modelName = log.model.split('/').pop() || log.model;
                    
                    let promptDesc = 'Itinerary Generation';
                    let isChat = false;
                    
                    if (log.parameters) {
                      const params = typeof log.parameters === 'string' ? JSON.parse(log.parameters) : log.parameters;
                      if (params.promptType === 'chat_doubt' || params.message) {
                        promptDesc = `Chat Doubt: "${params.message?.slice(0, 40) || 'Doubt text'}${params.message?.length > 40 ? '...' : ''}"`;
                        isChat = true;
                      } else if (params.isCircuit) {
                        promptDesc = 'Circuit Itinerary Generation';
                      } else if (params.destinations) {
                        promptDesc = `Itinerary: ${Array.isArray(params.destinations) ? params.destinations.length : 1} Dest`;
                      }
                    }

                    return (
                      <tr 
                        key={log.id} 
                        onClick={() => setSelectedLog(log)}
                        className="hover:bg-accent/5 cursor-pointer transition-colors group"
                      >
                        <td className="px-6 py-4">
                          {log.success ? (
                            <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10 border-none rounded-xl gap-1.5 flex items-center w-fit py-1 px-2.5">
                              <CheckCircle className="h-3 w-3" />
                              <span className="font-bold text-[10px] tracking-wide uppercase">OK</span>
                            </Badge>
                          ) : (
                            <Badge className="bg-rose-500/10 text-rose-600 hover:bg-rose-500/10 border-none rounded-xl gap-1.5 flex items-center w-fit py-1 px-2.5">
                              <XCircle className="h-3 w-3" />
                              <span className="font-bold text-[10px] tracking-wide uppercase">FAIL</span>
                            </Badge>
                          )}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-muted-foreground select-all">
                          {modelName}
                        </td>
                        <td className="px-6 py-4 font-bold flex items-center gap-2">
                          {isChat ? (
                            <MessageSquare className="h-3.5 w-3.5 text-primary shrink-0" />
                          ) : (
                            <Compass className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                          )}
                          <span className="truncate max-w-[280px]">{promptDesc}</span>
                        </td>
                        <td className="px-6 py-4 text-right font-black">
                          <span className={
                            log.latencyMs < 1500 ? 'text-emerald-500' : 
                            log.latencyMs < 4000 ? 'text-amber-500' : 'text-rose-500'
                          }>
                            {log.latencyMs}ms
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-muted-foreground font-mono">
                          {log.promptTokens + log.outputTokens} <span className="text-[10px] opacity-40">({log.promptTokens}/{log.outputTokens})</span>
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground/60 font-semibold font-mono">
                          {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                        </td>
                        <td className="px-6 py-4 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                          <ArrowRight className="h-4 w-4 text-primary ml-auto" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="absolute inset-0" 
            onClick={() => setSelectedLog(null)} 
          />
          <div className="relative bg-white border border-border/50 rounded-[2.5rem] shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-y-auto flex flex-col p-8 z-10 animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Telemetry Inspector</span>
                <h3 className="text-xl font-black text-foreground tracking-tight">Request Audit Profile</h3>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setSelectedLog(null)}
                className="h-10 w-10 rounded-2xl bg-accent/5 hover:bg-accent/10"
              >
                ✕
              </Button>
            </div>

            {/* Content info */}
            <div className="space-y-6 flex-1">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-accent/5 rounded-2xl space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">LLM Engine</span>
                  <span className="text-xs font-black font-mono">{selectedLog.model}</span>
                </div>
                <div className="p-4 bg-accent/5 rounded-2xl space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">Timestamp</span>
                  <span className="text-xs font-bold font-mono">{new Date(selectedLog.createdAt).toLocaleString()}</span>
                </div>
                <div className="p-4 bg-accent/5 rounded-2xl space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">Latency Metrics</span>
                  <span className="text-xs font-black">{selectedLog.latencyMs} ms ({ (selectedLog.latencyMs/1000).toFixed(2) }s)</span>
                </div>
                <div className="p-4 bg-accent/5 rounded-2xl space-y-1">
                  <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">Token Breakdown</span>
                  <span className="text-xs font-black font-mono">Prompt: {selectedLog.promptTokens} | Output: {selectedLog.outputTokens}</span>
                </div>
              </div>

              {/* Status banner */}
              {selectedLog.success ? (
                <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-3">
                  <CheckCircle className="h-5 w-5 text-emerald-500 shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-emerald-800">Invocations Complete & Valid</p>
                    <p className="text-[10px] text-emerald-600 font-medium">Response JSON compiled and returned cleanly from server.</p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-rose-500/5 border border-rose-500/10 rounded-2xl flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-rose-800">Invocations Failed / Interrupted</p>
                      <p className="text-[10px] text-rose-600 font-medium">Check logs below for detailed connection or syntax failure notes.</p>
                    </div>
                  </div>
                  {selectedLog.errorMessage && (
                    <div className="p-3 bg-rose-500/10 rounded-xl font-mono text-[11px] text-rose-700 select-all border border-rose-500/10 mt-1 whitespace-pre-wrap">
                      {selectedLog.errorMessage}
                    </div>
                  )}
                </div>
              )}

              {/* Prompt Parameters Section */}
              <div className="space-y-2">
                <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Prompt Parameters & Context</h4>
                <div className="p-4 bg-black/[0.02] border border-border/30 rounded-2xl overflow-x-auto">
                  {(() => {
                    try {
                      const params = typeof selectedLog.parameters === 'string' 
                        ? JSON.parse(selectedLog.parameters) 
                        : selectedLog.parameters;

                      if (params.promptType === 'chat_doubt' || params.message) {
                        return (
                          <div className="space-y-4">
                            <div className="flex items-start gap-3">
                              <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
                                <User className="h-4 w-4" />
                              </div>
                              <div className="space-y-1">
                                <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest">Traveler Question</span>
                                <p className="text-xs font-bold text-foreground bg-white border border-border/30 p-3 rounded-xl shadow-sm italic">
                                  "{params.message}"
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/30">
                              <div>
                                <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">Reference Context</span>
                                <span className="text-xs font-black uppercase text-foreground">{params.itemType}: {params.itemId}</span>
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-muted-foreground/50 uppercase tracking-widest block">User Node</span>
                                <span className="text-xs font-bold font-mono text-muted-foreground select-all">{selectedLog.userId}</span>
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <pre className="text-[10px] font-mono text-muted-foreground select-all whitespace-pre">
                          {JSON.stringify(params, null, 2)}
                        </pre>
                      );
                    } catch (e) {
                      return <span className="text-xs text-muted-foreground italic">Raw: {String(selectedLog.parameters)}</span>;
                    }
                  })()}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-8 pt-6 border-t border-border/40 flex justify-end gap-3">
              <Button 
                onClick={() => setSelectedLog(null)}
                className="h-12 px-6 rounded-2xl font-black uppercase tracking-widest text-[10px]"
              >
                Close Audit Profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
