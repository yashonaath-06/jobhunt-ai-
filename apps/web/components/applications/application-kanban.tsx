'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import { 
  Briefcase, Send, Phone, Code, Building, 
  Trophy, XCircle, Ghost, MoreHorizontal, Calendar, MessageSquare,
  ChevronRight, ChevronLeft
} from 'lucide-react'

const columns = [
  { id: 'SAVED', title: 'Saved', icon: Briefcase, color: 'bg-gray-500' },
  { id: 'APPLIED', title: 'Applied', icon: Send, color: 'bg-blue-500' },
  { id: 'PHONE_SCREEN', title: 'Phone Screen', icon: Phone, color: 'bg-purple-500' },
  { id: 'TECHNICAL', title: 'Technical', icon: Code, color: 'bg-orange-500' },
  { id: 'ONSITE', title: 'Onsite', icon: Building, color: 'bg-pink-500' },
  { id: 'OFFER', title: 'Offer', icon: Trophy, color: 'bg-green-500' },
  { id: 'REJECTED', title: 'Rejected', icon: XCircle, color: 'bg-red-500' },
  { id: 'GHOSTED', title: 'Ghosted', icon: Ghost, color: 'bg-gray-400' },
]

export function ApplicationKanban({ applications, onUpdate }: { applications: any[], onUpdate: () => void }) {
  const [draggedApp, setDraggedApp] = useState<string | null>(null)
  const [selectedApp, setSelectedApp] = useState<any>(null)

  const getColumnApps = (status: string) => 
    applications.filter(app => app.status === status)

  const handleDragStart = (appId: string) => {
    setDraggedApp(appId)
  }

  const handleDrop = async (status: string) => {
    if (!draggedApp) return

    try {
      const updates: any = { status }
      if (status === 'APPLIED') {
        updates.applied_at = new Date().toISOString()
      }

      const { error } = await supabase
        .from('applications')
        .update(updates)
        .eq('id', draggedApp)

      if (error) throw error

      toast.success(`Moved to ${columns.find(c => c.id === status)?.title}`)
      onUpdate()
    } catch (error: any) {
      toast.error(error.message)
    }
    setDraggedApp(null)
  }

  const moveStatus = async (appId: string, direction: 'forward' | 'backward') => {
    const app = applications.find(a => a.id === appId)
    if (!app) return

    const currentIndex = columns.findIndex(c => c.id === app.status)
    const newIndex = direction === 'forward' ? currentIndex + 1 : currentIndex - 1

    if (newIndex < 0 || newIndex >= columns.length) return

    await handleDrop(columns[newIndex].id)
    setDraggedApp(appId)
  }

  return (
    <div className="flex gap-3 overflow-x-auto pb-4 min-h-[600px]">
      {columns.map((column) => {
        const ColumnIcon = column.icon
        const apps = getColumnApps(column.id)

        return (
          <div 
            key={column.id}
            className="flex-shrink-0 w-72"
            onDragOver={(e) => e.preventDefault()}
            onDrop={() => handleDrop(column.id)}
          >
            <Card className="h-full bg-muted/30">
              <CardHeader className="pb-3 p-4">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${column.color}`} />
                  <ColumnIcon className="w-4 h-4 text-muted-foreground" />
                  {column.title}
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {apps.length}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0 space-y-2">
                {apps.map((app) => (
                  <div
                    key={app.id}
                    draggable
                    onDragStart={() => handleDragStart(app.id)}
                    className="bg-background p-3 rounded-lg shadow-sm border border-muted-foreground/10 
                             hover:shadow-md transition-all cursor-move group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-sm truncate">{app.job?.title || 'Unknown Job'}</p>
                        <p className="text-xs text-muted-foreground">{app.job?.company || 'Unknown Company'}</p>
                      </div>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-6 w-6 opacity-0 group-hover:opacity-100"
                            onClick={() => setSelectedApp(app)}
                          >
                            <MoreHorizontal className="h-3 w-3" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Application Details</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Job</Label>
                              <p className="font-medium">{app.job?.title}</p>
                              <p className="text-sm text-muted-foreground">{app.job?.company}</p>
                            </div>
                            <div>
                              <Label>Status</Label>
                              <Badge className="mt-1">{columns.find(c => c.id === app.status)?.title}</Badge>
                            </div>
                            <div>
                              <Label>Applied Date</Label>
                              <p className="text-sm">{app.applied_at ? formatDate(app.applied_at) : 'Not applied yet'}</p>
                            </div>
                            <div>
                              <Label>Notes</Label>
                              <Textarea 
                                defaultValue={app.notes || ''}
                                placeholder="Add notes..."
                                rows={3}
                              />
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => moveStatus(app.id, 'backward')}
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => moveStatus(app.id, 'forward')}
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>

                    <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="w-3 h-3" />
                      {app.applied_at ? formatDate(app.applied_at) : 'Not applied'}
                    </div>

                    {app.notes && (
                      <div className="mt-1 flex items-start gap-1 text-xs text-muted-foreground">
                        <MessageSquare className="w-3 h-3 mt-0.5" />
                        <span className="line-clamp-2">{app.notes}</span>
                      </div>
                    )}
                  </div>
                ))}

                {apps.length === 0 && (
                  <div className="text-center py-6 text-muted-foreground text-xs">
                    Drop here
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )
      })}
    </div>
  )
}