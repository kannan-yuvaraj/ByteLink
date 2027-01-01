import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { MessageSquare, FileText, Users, Send, Upload, CheckCircle, XCircle, Bot, Plus, Trash2, ListTodo } from 'lucide-react';
import { useMockAuth } from '@/contexts/MockAuthContext';
import { getTeam, getEvent, getFilesByTeam, memberName, subscribeToTeams, subscribeToMessages, sendMessage, uploadFile, acceptJoinRequest, rejectJoinRequest, subscribeToReminders, addReminder, toggleReminder, deleteReminder, MockTeam, MockMessage, MockFile, MockReminder, MockEvent } from '@/stores/mockDataStore';
import { toast } from 'sonner';

export default function TeamDetail() {
  const { teamId } = useParams<{ teamId: string }>();
  const { user } = useMockAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [team, setTeam] = useState<MockTeam | null>(null);
  const [event, setEvent] = useState<MockEvent | null>(null);
  const [messages, setMessages] = useState<MockMessage[]>([]);
  const [files, setFiles] = useState<MockFile[]>([]);
  const [reminders, setReminders] = useState<MockReminder[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [reminderInput, setReminderInput] = useState('');
  const [isAiAssisted, setIsAiAssisted] = useState(false);
  const [loading, setLoading] = useState(true);

  const isCreator = team?.creator_id === user?.user_id;
  const isMember = team?.member_ids?.includes(user?.user_id || '');

  useEffect(() => {
    if (!teamId) return;
    
    const unsubTeam = subscribeToTeams(() => setTeam(getTeam(teamId)));
    setFiles(getFilesByTeam(teamId));
    const teamData = getTeam(teamId);
    
    if (teamData?.event_id) {
      setEvent(getEvent(teamData.event_id));
    }
    
    setLoading(false);

    // TODO: Replace with Firebase real-time listeners
    const unsubMessages = subscribeToMessages(teamId, (msgs) => {
      setMessages(msgs);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    });

    const unsubReminders = user ? subscribeToReminders(user.user_id, teamId, setReminders) : () => {};

    return () => { unsubTeam(); unsubMessages(); unsubReminders(); };
  }, [teamId, user]);

  const handleSendMessage = () => {
    if (!messageInput.trim() || !user || !teamId) return;

    // TODO: Save to Firestore 'team_messages' collection
    sendMessage({
      team_id: teamId,
      sender_id: user.user_id,
      sender_name: user.display_name,
      content: messageInput,
      is_ai_assisted: isAiAssisted
    });
    setMessageInput('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user || !teamId) return;

    // TODO: Upload to Firebase Storage, save metadata to Firestore
    uploadFile({
      team_id: teamId,
      file_name: file.name,
      uploader_id: user.user_id,
      uploader_name: user.display_name,
      is_ai_assisted: isAiAssisted
    });
    setFiles(getFilesByTeam(teamId));
    e.target.value = '';
    toast.success('File name added. The file itself stays with you.');
  };

  const handleAddReminder = () => {
    if (!reminderInput.trim() || !user || !teamId) return;
    // TODO: Save to Firestore (private per user)
    addReminder({ user_id: user.user_id, team_id: teamId, text: reminderInput });
    setReminderInput('');
  };

  const handleAcceptRequest = (userId: string) => {
    if (!teamId) return;
    acceptJoinRequest(teamId, userId);
    toast.success('Member added!');
  };

  const handleRejectRequest = (userId: string) => {
    if (!teamId) return;
    rejectJoinRequest(teamId, userId);
    toast.success('Request rejected');
  };

  const formatTime = (timestamp: string) => new Date(timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  if (loading) return <AppLayout title="Loading..." subtitle=""><div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div></AppLayout>;

  if (!team) return <AppLayout title="Team Not Found" subtitle=""><Card className="p-8 text-center"><p className="text-muted-foreground mb-4">This team doesn't exist.</p><Button onClick={() => navigate('/events')}>Browse Events</Button></Card></AppLayout>;

  return (
    <AppLayout title={team.name} subtitle={event?.name || team.description}>
      <div className="max-w-7xl mx-auto">
        <div className="grid gap-6 lg:grid-cols-4">
          {/* Main Content */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="chat" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="chat"><MessageSquare className="h-4 w-4 mr-2" />Chat</TabsTrigger>
                <TabsTrigger value="files"><FileText className="h-4 w-4 mr-2" />Files</TabsTrigger>
              </TabsList>

              <TabsContent value="chat" className="mt-4">
                <Card className="flex flex-col h-[500px]">
                  <ScrollArea className="flex-1 p-4">
                    {messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                        <MessageSquare className="h-12 w-12 mb-3 opacity-50" />
                        <p>No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {messages.map((msg) => (
                          <div key={msg.id} className={`flex gap-3 ${msg.sender_id === user?.user_id ? 'flex-row-reverse' : ''}`}>
                            <Avatar className="h-8 w-8"><AvatarFallback className="text-xs">{msg.sender_name?.slice(0, 2).toUpperCase()}</AvatarFallback></Avatar>
                            <div className={`max-w-[70%] ${msg.sender_id === user?.user_id ? 'text-right' : ''}`}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-text-primary">{msg.sender_name}</span>
                                {msg.is_ai_assisted && <Badge variant="outline" className="text-xs px-1.5 py-0"><Bot className="h-3 w-3 mr-1" />AI-assisted</Badge>}
                                <span className="text-xs text-muted-foreground">{formatTime(msg.timestamp)}</span>
                              </div>
                              <div className={`rounded-lg px-3 py-2 ${msg.sender_id === user?.user_id ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                <p className="text-sm text-inherit break-words">{msg.content}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                    )}
                  </ScrollArea>
                  {isMember && (
                    <div className="p-4 border-t">
                      <div className="flex items-center gap-2 mb-3">
                        <Switch id="ai-mode" checked={isAiAssisted} onCheckedChange={setIsAiAssisted} />
                        <Label htmlFor="ai-mode" className="text-sm text-muted-foreground">AI-assisted content</Label>
                      </div>
                      <div className="flex gap-2">
                        <Input placeholder="Type a message..." value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()} />
                        <Button onClick={handleSendMessage} disabled={!messageInput.trim()} aria-label="Send"><Send className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  )}
                </Card>
              </TabsContent>

              <TabsContent value="files" className="mt-4">
                <Card className="p-4">
                  {isMember && (
                    <div className="mb-4">
                      <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileUpload} />
                      <Button variant="outline" onClick={() => fileInputRef.current?.click()}><Upload className="h-4 w-4 mr-2" />Add File</Button>
                    </div>
                  )}
                  {files.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground"><FileText className="h-12 w-12 mx-auto mb-3 opacity-50" /><p>No files yet. This demo keeps only the file's name.</p></div>
                  ) : (
                    <div className="space-y-2">{files.map((file) => (
                      <div key={file.id} className="flex items-center gap-3 p-3 rounded-lg border">
                        <FileText className="h-5 w-5 text-primary" />
                        <div className="flex-1"><p className="text-sm font-medium">{file.file_name}</p><p className="text-xs text-muted-foreground">{file.uploader_name}</p></div>
                        {file.is_ai_assisted && <Badge variant="outline" className="text-xs"><Bot className="h-3 w-3 mr-1" />AI</Badge>}
                      </div>
                    ))}</div>
                  )}
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="p-4">
              <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2"><Users className="h-4 w-4" />Members ({team.member_ids.length})</h3>
              <div className="space-y-3">{team.member_ids.map((id) => (
                <div key={id} className="flex items-center gap-3"><Avatar><AvatarFallback>{memberName(id).slice(0, 2).toUpperCase()}</AvatarFallback></Avatar><span className="text-sm">{memberName(id)}{id === team.creator_id && ' (started the team)'}</span></div>
              ))}</div>
            </Card>

            {isCreator && team.join_requests?.length > 0 && (
              <Card className="p-4">
                <h3 className="font-semibold text-text-primary mb-4">Join Requests</h3>
                <div className="space-y-3">{team.join_requests.map((userId) => (
                  <div key={userId} className="flex items-center gap-2">
                    <span className="flex-1 text-sm">{memberName(userId)}</span>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-success" aria-label={`Accept ${memberName(userId)}`} onClick={() => handleAcceptRequest(userId)}><CheckCircle className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive" aria-label={`Decline ${memberName(userId)}`} onClick={() => handleRejectRequest(userId)}><XCircle className="h-4 w-4" /></Button>
                  </div>
                ))}</div>
              </Card>
            )}

            <Card className="p-4">
              <h3 className="font-semibold text-text-primary mb-4 flex items-center gap-2"><ListTodo className="h-4 w-4" />Personal Reminders</h3>
              <div className="space-y-2 mb-3">{reminders.map((r) => (
                <div key={r.id} className="flex items-center gap-2">
                  <Checkbox checked={r.is_done} onCheckedChange={() => toggleReminder(r.id)} />
                  <span className={`flex-1 text-sm ${r.is_done ? 'line-through text-muted-foreground' : ''}`}>{r.text}</span>
                  <Button size="icon" variant="ghost" className="h-6 w-6" aria-label="Delete reminder" onClick={() => deleteReminder(r.id)}><Trash2 className="h-3 w-3" /></Button>
                </div>
              ))}</div>
              <div className="flex gap-2">
                <Input placeholder="Add reminder..." value={reminderInput} onChange={(e) => setReminderInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAddReminder()} />
                <Button size="icon" aria-label="Add reminder" onClick={handleAddReminder}><Plus className="h-4 w-4" /></Button>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
