import { useEffect, useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Loader, ChevronLeft, ChevronRight, X, User, Sparkles, FileText } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';

interface PastAnswer {
  aiTask: string;
  userAnwer: string | null;
  createdDate: string;
}

interface UserProfile {
  summary?: string;
  personality?: string;
  softSkills?: string | string[] | null;
  hardSkills?: string | string[] | null;
}

interface SharedTwinData {
  twinOwnerId: string;
  twinOwnerName: string;
  userProfile?: UserProfile;
  pastAnswer?: PastAnswer[];
}

const RECORDS_PER_PAGE = 5;

// Helper function to extract skills from various field names and formats
const normalizeSkills = (skills: string | string[] | null | undefined): string[] => {
  if (!skills) {
    console.log('normalizeSkills: skills is null/undefined', skills);
    return [];
  }

  // If already an array, filter out empty strings
  if (Array.isArray(skills)) {
    console.log('normalizeSkills: is array, length:', skills.length);
    return skills.filter(s => typeof s === 'string' && s.trim().length > 0);
  }

  // If it's a string, split by common delimiters
  if (typeof skills === 'string') {
    console.log('normalizeSkills: is string, input:', skills);
    // Split by commas, semicolons, newlines, or "and"
    const items = skills
      .split(/[,;|\n]+|(?:\s+and\s+)/i)
      .map(item => item.trim())
      .filter(item => item.length > 0 && item.length < 200); // Filter out very long items (likely extra text)

    console.log('normalizeSkills: output items:', items);
    return items;
  }

  return [];
};

export default function Share() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const [data, setData] = useState<SharedTwinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Calculate pagination - must be called before early returns
  const records = useMemo(() => {
    const items = data?.pastAnswer || [];
    return items.sort((a, b) => new Date(a.createdDate).getTime() - new Date(b.createdDate).getTime());
  }, [data?.pastAnswer]);

  // Generate heatmap data from activity by date (dynamic, showing all dates from earliest to latest)
  const heatmapData = useMemo(() => {
    if (!records || records.length === 0) return [];

    // Group responses by date
    const dateMap = new Map<string, number>();
    let minDate = new Date();
    let maxDate = new Date(0);

    records.forEach(record => {
      const recordDate = new Date(record.createdDate);
      if (recordDate < minDate) minDate = recordDate;
      if (recordDate > maxDate) maxDate = recordDate;

      const date = recordDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      });
      dateMap.set(date, (dateMap.get(date) || 0) + 1);
    });

    // Generate all dates from min to max
    const allDates = [];
    const currentDate = new Date(minDate);
    while (currentDate <= maxDate) {
      const dateStr = currentDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit'
      });
      allDates.push({
        date: dateStr,
        responses: dateMap.get(dateStr) || 0,
        timestamp: new Date(dateStr).getTime()
      });
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return allDates.sort((a, b) => a.timestamp - b.timestamp);
  }, [records]);

  // Get color based on intensity
  const getColor = (value: number, max: number) => {
    const intensity = value / max;
    if (intensity === 0) return '#f0f0f0';
    if (intensity < 0.25) return '#c6e48b';
    if (intensity < 0.5) return '#7bc96f';
    if (intensity < 0.75) return '#239a3b';
    return '#196127';
  };

  const maxResponses = heatmapData.length > 0
    ? Math.max(...heatmapData.map(d => d.responses))
    : 1;

  const totalPages = Math.ceil(records.length / RECORDS_PER_PAGE);
  const startIndex = (currentPage - 1) * RECORDS_PER_PAGE;
  const endIndex = startIndex + RECORDS_PER_PAGE;
  const displayedRecords = records.slice(startIndex, endIndex);

  useEffect(() => {
    const fetchSharedData = async () => {
      if (!token) {
        setError('Invalid share token');
        setLoading(false);
        return;
      }

      try {
        let response = await apiFetch(`/api/user-reflection/share/${token}`);

        if (response.status === 404) {
          response = await apiFetch(`/api/user-reflection/user/twin/${token}`);
        }

        if (response.ok) {
          const sharedData = await response.json();
          console.log('=== SHARE PAGE - Full Response ===', JSON.stringify(sharedData, null, 2));
          console.log('=== UserProfile Data ===', JSON.stringify(sharedData.userProfile, null, 2));

          // Debug: log all available fields in userProfile
          if (sharedData.userProfile) {
            console.log('Available fields in userProfile:', Object.keys(sharedData.userProfile));
            console.log('softSkills:', sharedData.userProfile.softSkills);
            console.log('hardSkills:', sharedData.userProfile.hardSkills);
          }

          // Normalize the response: rename skills -> softSkills and experience -> hardSkills
          if (sharedData.userProfile) {
            if (sharedData.userProfile.skills && !sharedData.userProfile.softSkills) {
              sharedData.userProfile.softSkills = sharedData.userProfile.skills;
            }
            if (sharedData.userProfile.experience && !sharedData.userProfile.hardSkills) {
              sharedData.userProfile.hardSkills = sharedData.userProfile.experience;
            }
          }

          setData(sharedData);
        } else if (response.status === 404) {
          setError('Share link expired or not found');
        } else if (response.status === 403) {
          setError('You do not have permission to view this content');
        } else {
          setError('Failed to load shared content');
        }
      } catch (err) {
        console.error('Error fetching shared data:', err);
        setError('Failed to load shared content');
      } finally {
        setLoading(false);
      }
    };

    fetchSharedData();
  }, [token]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="flex flex-col items-center gap-4">
          <Loader className="w-8 h-8 animate-spin text-logo-blue" />
          <p className="text-slate-600 font-medium">Loading shared content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Unable to Load</h1>
          <p className="text-slate-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">No Content</h1>
          <p className="text-slate-600 mb-6">The shared content could not be found.</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 transition"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const handlePreviousPage = () => {
    setCurrentPage(prev => Math.max(1, prev - 1));
  };

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(totalPages, prev + 1));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-logo-blue/10 to-electric-teal/10 rounded-lg shadow-lg p-8 mb-8 border border-logo-blue/20">
          <div className="mb-6">
            <h1 className="text-4xl font-bold text-slate-900">{data.twinOwnerName}'s Experience logbook</h1>
            <p className="text-lg text-slate-600 mt-4">
              This is a read-only view of <span className="font-semibold text-logo-blue">{data.twinOwnerName}</span>'s Experience logbook showcasing their learning journey.
            </p>
          </div>
        </div>

        {/* Profile Section */}
        {data.userProfile && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8 border border-electric-teal/20">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-electric-teal to-neural-blue flex items-center justify-center text-white shadow-lg ring-2 ring-ai-accent/30 flex-shrink-0">
                <img
                  src="https://cdn.builder.io/api/v1/image/assets%2Ff5787d212c814bed96aeb46924870303%2Ffa4a3d611a11488ea2f8fae41481ff11?format=webp&width=800"
                  alt={data.twinOwnerName}
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover"
                />
              </div>
              <div>
                <h2 className="text-3xl font-bold text-slate-900 mb-1">{data.twinOwnerName}</h2>
                <p className="text-electric-teal font-semibold">Living CV</p>
              </div>
            </div>

            {/* Profile Section */}
            {data.userProfile.summary && (
              <Card className="border-electric-teal/20 mb-4">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <User className="h-4 w-4 text-logo-teal" />
                    <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent font-bold text-sm">
                      ✨ Profile ✨
                    </h3>
                  </div>
                  <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed">
                    {data.userProfile.summary}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Personality Section */}
            {data.userProfile.personality && (
              <Card className="border-electric-teal/20 mb-4">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <User className="h-4 w-4 text-logo-teal" />
                    <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent font-bold text-sm">
                      ✨ Personality ✨
                    </h3>
                  </div>
                  <p className="text-sm text-gray-800 dark:text-gray-100 leading-relaxed">
                    {data.userProfile.personality}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Skills Grid */}
            {(() => {
              const softSkills = normalizeSkills(data.userProfile.softSkills);
              const hardSkills = normalizeSkills(data.userProfile.hardSkills);

              return (softSkills.length > 0 || hardSkills.length > 0) ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Soft Skills */}
                  {softSkills.length > 0 && (
                    <Card className="border-electric-teal/20">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="h-4 w-4 text-logo-teal" />
                          <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent font-bold text-sm">
                            ✨ Soft Skills ✨
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {softSkills.map((skill, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span>
                              <p className="text-sm text-gray-800 dark:text-gray-100">
                                {skill}
                              </p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Hard Skills */}
                  {hardSkills.length > 0 && (
                    <Card className="border-electric-teal/20">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="h-4 w-4 text-logo-teal" />
                          <h3 className="bg-gradient-to-r from-logo-teal via-electric-teal to-logo-blue bg-clip-text text-transparent font-bold text-sm">
                            ✨ Hard Skills ✨
                          </h3>
                        </div>
                        <div className="space-y-2">
                          {hardSkills.map((item, index) => (
                            <div key={index} className="flex items-start gap-2">
                              <span className="text-green-500 font-bold flex-shrink-0 mt-0.5">✓</span>
                              <p className="text-sm text-gray-800 dark:text-gray-100">
                                {item}
                              </p>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              ) : null;
            })()}

            {/* Empty State */}
            {!data.userProfile.summary && !data.userProfile.personality && !data.userProfile.softSkills && !data.userProfile.hardSkills && (
              <Card className="border-electric-teal/20">
                <CardContent className="p-4 text-center">
                  <p className="text-sm text-gray-600">
                    CV data is being built. Check back soon!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Activity Heatmap */}
        {data.pastAnswer && data.pastAnswer.length > 0 && heatmapData.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <h2 className="text-2xl font-bold text-slate-900 mb-6">📊 Learning Activity</h2>
            <div className="space-y-4">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={heatmapData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    angle={-45}
                    textAnchor="end"
                    height={80}
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis
                    label={{ value: 'Responses', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip
                    formatter={(value) => [`${value} response${value > 1 ? 's' : ''}`, 'Responses']}
                    labelFormatter={(label) => `Date: ${label}`}
                  />
                  <Bar dataKey="responses" fill="#0ea5e9" radius={[8, 8, 0, 0]}>
                    {heatmapData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={getColor(entry.responses, maxResponses)}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-4">
                <div className="flex gap-2 items-center">
                  <span>Activity Level:</span>
                  <div className="flex gap-1">
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#f0f0f0' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#c6e48b' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#7bc96f' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#239a3b' }}></div>
                    <div className="w-3 h-3 rounded" style={{ backgroundColor: '#196127' }}></div>
                  </div>
                  <span>Low to High</span>
                </div>
                <span>Total: {records.length} response{records.length > 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
        )}

        {/* Conversation History */}
        {data.pastAnswer && data.pastAnswer.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">✨ Learning Journey ✨</h2>
              <div className="text-sm text-slate-500">
                {records.length > 0 ? (
                  <span>
                    Showing {startIndex + 1}-{Math.min(endIndex, records.length)} of {records.length}
                  </span>
                ) : (
                  <span>0 records</span>
                )}
              </div>
            </div>

            {displayedRecords.length > 0 ? (
              <>
                <div className="space-y-6">
                  {displayedRecords.map((item, idx) => (
                    <div key={startIndex + idx} className="border-l-4 border-logo-blue/30 pl-6 py-2">
                      <p className="text-xs text-slate-400 mb-2">{formatDate(item.createdDate)}</p>

                      {/* User Response */}
                      {item.userAnwer && (
                        <div className="mb-4 bg-slate-50 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-slate-700 mb-2">Response:</p>
                          <p className="text-slate-700 leading-relaxed text-sm">{item.userAnwer}</p>
                        </div>
                      )}

                      {/* Guide Question/AI Task */}
                      {item.aiTask && (
                        <div className="bg-gradient-to-r from-logo-blue/5 to-electric-teal/5 p-4 rounded-lg">
                          <p className="text-sm font-semibold text-slate-700 mb-2">Guide Question:</p>
                          <p className="text-slate-700 leading-relaxed text-sm">{item.aiTask}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-4">
                    <button
                      onClick={handlePreviousPage}
                      disabled={currentPage === 1}
                      className="flex items-center gap-2 px-4 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      Previous
                    </button>

                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                      className="flex items-center gap-2 px-4 py-2 bg-logo-blue text-white rounded-lg hover:bg-logo-blue/90 disabled:bg-slate-300 disabled:cursor-not-allowed transition"
                    >
                      Next
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-slate-600">No records found.</p>
              </div>
            )}
          </div>
        )}

        {(!data.pastAnswer || data.pastAnswer.length === 0) && (
          <div className="bg-white rounded-lg shadow-lg p-8 mb-8 text-center">
            <p className="text-slate-600">No learning journey data available yet.</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-slate-500 text-sm">
          <p>This is a read-only view of shared twin content.</p>
        </div>
      </div>
    </div>
  );
}
