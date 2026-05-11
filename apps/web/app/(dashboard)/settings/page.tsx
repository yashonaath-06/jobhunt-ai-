'use client'

import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { Loader2, Save, User, Bell, Target, MapPin } from 'lucide-react'

export default function SettingsPage() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [settings, setSettings] = useState<any>(null)
  const [profile, setProfile] = useState<any>(null)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      const { data: settingsData } = await supabase
        .from('user_settings')
        .select('*')
        .eq('user_id', session.user.id)
        .single()

      setProfile(profileData)
      setSettings(settingsData)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      await supabase
        .from('profiles')
        .update({
          name: profile.name,
          phone: profile.phone,
          linkedin_url: profile.linkedin_url,
          location: profile.location,
        })
        .eq('id', session.user.id)

      await supabase
        .from('user_settings')
        .update({
          email_digest: settings.email_digest,
          digest_frequency: settings.digest_frequency,
          preferred_locations: settings.preferred_locations,
          max_job_age_days: settings.max_job_age_days,
          min_match_score: settings.min_match_score,
          auto_tailor: settings.auto_tailor,
          dark_mode: settings.dark_mode,
          target_roles: settings.target_roles,
        })
        .eq('user_id', session.user.id)

      toast.success('Settings saved!')
    } catch (e: any) {
      toast.error(e.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">
          Manage your profile and preferences
        </p>
      </div>

      <div className="grid gap-6">
        {/* Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input 
                  value={profile?.name || ''} 
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={profile?.email || ''} disabled />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input 
                  value={profile?.phone || ''} 
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input 
                  value={profile?.location || ''} 
                  onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>LinkedIn URL</Label>
              <Input 
                value={profile?.linkedin_url || ''} 
                onChange={(e) => setProfile({ ...profile, linkedin_url: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Job Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5" />
              Job Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Target Roles</Label>
              <div className="flex flex-wrap gap-2">
                {settings?.target_roles?.map((role: string) => (
                  <Badge key={role} variant="secondary">{role}</Badge>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Preferred Locations
              </Label>
              <div className="flex flex-wrap gap-2">
                {settings?.preferred_locations?.map((loc: string) => (
                  <Badge key={loc} variant="outline">{loc}</Badge>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Max Job Age (days)</Label>
                <Input 
                  type="number" 
                  value={settings?.max_job_age_days || 15}
                  onChange={(e) => setSettings({ ...settings, max_job_age_days: parseInt(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label>Min Match Score (%)</Label>
                <Input 
                  type="number" 
                  value={settings?.min_match_score || 60}
                  onChange={(e) => setSettings({ ...settings, min_match_score: parseInt(e.target.value) })}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notifications
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Daily Job Digest</p>
                <p className="text-sm text-muted-foreground">Receive daily email with new job matches</p>
              </div>
              <Switch 
                checked={settings?.email_digest || false}
                onCheckedChange={(v) => setSettings({ ...settings, email_digest: v })}
              />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Auto-Tailor Resume</p>
                <p className="text-sm text-muted-foreground">Automatically tailor resume for high-match jobs</p>
              </div>
              <Switch 
                checked={settings?.auto_tailor || false}
                onCheckedChange={(v) => setSettings({ ...settings, auto_tailor: v })}
              />
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="w-full gap-2"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  )
}