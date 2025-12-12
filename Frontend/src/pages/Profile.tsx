import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { API_BASE, ArtisanProfile, getMyArtisanProfile, updateMyArtisanProfile, getArtisanStories, postStory } from '@/lib/api';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<ArtisanProfile | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [stories, setStories] = useState<any[]>([]);
  const [posting, setPosting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        if (user?.role === 'artisan') {
          const p = await getMyArtisanProfile();
          setProfile(p);
          const s = await getArtisanStories(user.username);
          setStories(s);
        }
      } catch (e: any) {
        console.error(e);
      }
    }
    load();
  }, [user]);

  return (
    <div className="container mx-auto px-4 py-10 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>My Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div><span className="font-medium">Username:</span> {user?.username}</div>
          <div><span className="font-medium">Email:</span> {user?.email}</div>
          {user?.role === 'artisan' && (
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-3" style={{ color: '#3E3F29' }}>Artisan Profile</h3>
              {/* View mode */}
              {!editMode && (
                <div className="grid gap-4 md:grid-cols-3" style={{ background: '#F1F0E4' }}>
                  <div className="md:col-span-1 flex items-start justify-center p-4">
                    {profile?.profile_picture ? (
                      <img src={profile.profile_picture.startsWith('http') ? profile.profile_picture : `${API_BASE}${profile.profile_picture}`} alt="Profile" className="w-32 h-32 rounded-full object-cover border" />
                    ) : (
                      <div className="w-32 h-32 rounded-full border flex items-center justify-center text-sm" style={{ color: '#7D8D86' }}>No photo</div>
                    )}
                  </div>
                  <div className="md:col-span-2 p-4 space-y-2">
                    <div><span className="font-medium">Name:</span> {profile?.username || user?.username}</div>
                    <div><span className="font-medium">Bio:</span> {profile?.bio || '—'}</div>
                    <div><span className="font-medium">Location:</span> {profile?.location || '—'}</div>
                    <div className="flex gap-4">
                      <a href={profile?.facebook_link || '#'} target="_blank" className="underline" style={{ color: '#7D8D86' }} rel="noreferrer">Facebook</a>
                      <a href={profile?.instagram_link || '#'} target="_blank" className="underline" style={{ color: '#7D8D86' }} rel="noreferrer">Instagram</a>
                    </div>
                    <div className="text-sm" style={{ color: '#7D8D86' }}>Joined {profile ? new Date(profile.joined_at).toLocaleDateString() : '—'}</div>
                    <Button className="mt-2" style={{ background: '#BCA88D', color: '#3E3F29' }} onClick={() => setEditMode(true)}>Edit Profile</Button>
                  </div>
                </div>
              )}

              {/* Edit mode */}
              {editMode && (
                <form
                  className="grid gap-4 md:grid-cols-3 p-4"
                  style={{ background: '#F1F0E4' }}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formEl = e.currentTarget as HTMLFormElement;
                    const fd = new FormData(formEl);
                    setSaving(true);
                    try {
                      const updated = await updateMyArtisanProfile(fd);
                      setProfile(updated);
                      setEditMode(false);
                      toast({ title: 'Profile updated' });
                    } catch (err: any) {
                      toast({ title: 'Update failed', description: err.message, variant: 'destructive' });
                    } finally {
                      setSaving(false);
                    }
                  }}
                >
                  <div className="md:col-span-1">
                    <div className="mb-2 text-sm" style={{ color: '#3E3F29' }}>Profile Picture</div>
                    <input type="file" name="profile_picture" accept="image/*" />
                  </div>
                  <div className="md:col-span-2 space-y-3">
                    <div>
                      <div className="mb-1 text-sm" style={{ color: '#3E3F29' }}>Bio</div>
                      <textarea name="bio" defaultValue={profile?.bio} className="w-full border rounded p-2" rows={4} />
                    </div>
                    <div>
                      <div className="mb-1 text-sm" style={{ color: '#3E3F29' }}>Location</div>
                      <input name="location" defaultValue={profile?.location || ''} className="w-full border rounded p-2" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <div className="mb-1 text-sm" style={{ color: '#3E3F29' }}>Facebook</div>
                        <input name="facebook_link" defaultValue={profile?.facebook_link || ''} className="w-full border rounded p-2" />
                      </div>
                      <div>
                        <div className="mb-1 text-sm" style={{ color: '#3E3F29' }}>Instagram</div>
                        <input name="instagram_link" defaultValue={profile?.instagram_link || ''} className="w-full border rounded p-2" />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <Button type="submit" disabled={saving} style={{ background: '#BCA88D', color: '#3E3F29' }}>{saving ? 'Saving...' : 'Save Changes'}</Button>
                      <Button type="button" variant="outline" onClick={() => setEditMode(false)}>Cancel</Button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          )}
          {user?.role === 'artisan' && (
            <div className="mt-8">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-semibold" style={{ color: '#3E3F29' }}>My Stories</h3>
                <details>
                  <summary className="cursor-pointer underline" style={{ color: '#7D8D86' }}>Add New Story</summary>
                  <form
                    className="mt-3 p-4 rounded-lg border space-y-3"
                    style={{ background: '#F1F0E4', borderColor: '#BCA88D' }}
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const formEl = e.currentTarget as HTMLFormElement;
                      if (posting) return; // prevent double submit
                      const fd = new FormData(formEl);
                      setPosting(true);
                      try {
                        const created = await postStory(fd);
                        setStories((prev) => [created, ...prev]);
                        formEl.reset();
                        toast({ title: 'Story posted', description: 'Your story is now live.' });
                      } catch (err: any) {
                        const message = err?.message || 'Failed to post story';
                        toast({ title: 'Post failed', description: message, variant: 'destructive' });
                      } finally {
                        setPosting(false);
                      }
                    }}
                  >
                    <div>
                      <div className="mb-1 text-sm font-medium" style={{ color: '#3E3F29' }}>Caption</div>
                      <textarea name="caption" className="w-full border rounded-md p-2 focus:outline-none focus:ring-2 focus:ring-[#BCA88D]" rows={3} placeholder="Share your story..." required />
                    </div>
                    <div>
                      <div className="mb-1 text-sm font-medium" style={{ color: '#3E3F29' }}>Image (optional)</div>
                      <input type="file" name="image" accept="image/*" className="block w-full text-sm text-[#3E3F29] file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-[#BCA88D] file:text-[#3E3F29] hover:file:bg-[#a89479]" />
                    </div>
                    <div className="flex items-center justify-end">
                      <Button type="submit" disabled={posting} className="px-4" style={{ background: '#BCA88D', color: '#3E3F29' }}>{posting ? 'Posting...' : 'Post Story'}</Button>
                    </div>
                  </form>
                </details>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {stories.map((st) => {
                  const imgUrl = st.image ? (st.image.startsWith('http') ? st.image : `${API_BASE}${st.image.startsWith('/') ? '' : '/'}${st.image}`) : null;
                  return (
                    <div key={st.id} className="rounded border overflow-hidden" style={{ background: '#F1F0E4', borderColor: '#BCA88D' }}>
                      {imgUrl && (
                        <img src={imgUrl} alt="story" className="w-full h-48 object-cover" />
                      )}
                      <div className="p-3">
                        <p className="mb-2" style={{ color: '#3E3F29' }}>{st.caption}</p>
                        <p className="text-xs" style={{ color: '#7D8D86' }}>{new Date(st.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <Button 
            onClick={async () => {
              try {
                await logout();
                toast({
                  title: "Logged out",
                  description: "You have been successfully logged out",
                });
                navigate('/');
              } catch (error) {
                console.error('Logout failed:', error);
              }
            }} 
            className="mt-4"
          >
            Logout
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}



