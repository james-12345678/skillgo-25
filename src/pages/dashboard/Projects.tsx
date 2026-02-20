import { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Briefcase, PlusCircle, Users, Rocket, Calendar, BookOpen, Target, FileText } from "lucide-react";
import BackButton from "@/components/BackButton";

const Projects = () => {
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState("assigned");

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab === "create") {
      setActiveTab("create");
    }
  }, [searchParams]);

  return (
    <div className="space-y-0 -mt-4 sm:-mt-12 overflow-x-hidden w-full">
      {/* Header Area */}
      <div className="bg-slate-50/50 border-b border-slate-100 rounded-3xl p-6 sm:p-12 mb-10 relative">
        <div className="absolute top-2 left-2 sm:top-6 sm:left-6">
          <BackButton fallbackPath="/train-your-twin-app" />
        </div>
        <div className="flex flex-col items-center text-center pt-8 sm:pt-0">
          <div className="mb-2 font-poppins">
            <span className="text-[10px] sm:text-xs font-black text-logo-gold uppercase tracking-widest font-poppins">Workbench</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-slate-900 font-poppins">Projects</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          {/* Tabs List Area - Responsive layout */}
          <div className="w-full -mt-16 relative z-10 px-2 sm:px-0">
            <TabsList className="flex flex-col sm:flex-row w-full bg-white border border-slate-100 shadow-xl shadow-slate-200/50 rounded-2xl p-1.5 h-auto gap-1.5">
              <TabsTrigger
                value="assigned"
                className="w-full sm:flex-1 justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold data-[state=active]:bg-amber-400 data-[state=active]:text-slate-900 rounded-xl transition-all"
              >
                <Briefcase className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Assigned
              </TabsTrigger>
              <Link
                to="/verified-mentors"
                className="w-full sm:flex-1 flex items-center justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all border border-transparent"
              >
                <Users className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Get a mentor
              </Link>
              <TabsTrigger
                value="create"
                className="w-full sm:flex-1 justify-center gap-2 sm:gap-3 px-3 sm:px-8 py-3 sm:py-4 text-xs sm:text-sm font-bold data-[state=active]:bg-amber-400 data-[state=active]:text-slate-900 rounded-xl transition-all"
              >
                <PlusCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                Verify your CV
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Content Area */}
          <div className="py-8 sm:py-12">
            <TabsContent value="assigned" className="mt-0 animate-in fade-in duration-500 outline-none">
              <Card className="border-dashed border-2 border-slate-100 bg-slate-50/30 shadow-none rounded-3xl">
                <CardContent className="flex flex-col items-center justify-center py-12 sm:py-20 text-center px-4">
                  <div className="p-3 sm:p-4 bg-white rounded-2xl shadow-sm mb-4">
                    <Briefcase className="h-6 w-6 sm:h-8 sm:w-8 text-slate-200" />
                  </div>
                  <h3 className="font-bold text-slate-900 mb-1 font-poppins text-sm sm:text-base">No assigned projects yet</h3>
                  <p className="text-slate-400 text-[11px] sm:text-sm max-w-[180px] sm:max-w-[200px] font-poppins mx-auto">When projects are assigned to you, they will appear here.</p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="create" className="mt-0 animate-in slide-in-from-right-4 fade-in duration-500 outline-none">
              <div className="max-w-2xl mx-auto">
                <Card className="border-slate-200 shadow-xl shadow-slate-200/40 rounded-3xl overflow-hidden border-t-4 border-t-logo-teal">
                  <CardHeader className="text-center pb-2 pt-6 sm:pt-10 bg-slate-50/50 font-poppins px-4">
                    <CardTitle className="text-lg sm:text-2xl font-bold text-slate-900 flex items-center justify-center gap-2 font-poppins">
                      <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-logo-teal" />
                      Start a new project
                    </CardTitle>
                    <CardDescription className="text-[11px] sm:text-sm text-slate-500 mt-2 font-poppins px-4">
                      Define your project goals and track your thinking process.
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-5 sm:p-8 md:p-10 space-y-6 sm:space-y-8">
                    <div className="space-y-4 sm:space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="project-name" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                          <FileText className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          Project Name
                        </Label>
                        <Input
                          id="project-name"
                          placeholder="e.g. Market Entry Analysis"
                          className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="duration" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Duration
                          </Label>
                          <Input
                            id="duration"
                            placeholder="e.g. 4 weeks"
                            className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="domain" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                            <BookOpen className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                            Course / Domain
                          </Label>
                          <Input
                            id="domain"
                            placeholder="e.g. Engineering"
                            className="h-10 sm:h-12 border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="goal" className="flex items-center gap-2 text-[10px] sm:text-xs font-bold text-slate-500 uppercase tracking-wider font-poppins">
                          <Target className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                          Project Goal
                        </Label>
                        <Textarea
                          id="goal"
                          placeholder="What exactly do you want to achieve?"
                          className="min-h-[100px] sm:min-h-[120px] border-slate-200 focus:ring-logo-gold focus:border-logo-gold rounded-xl text-xs sm:text-base resize-none"
                        />
                      </div>
                    </div>

                    <div className="pt-2 flex justify-center">
                      <Button className="w-full sm:w-auto bg-logo-gold hover:bg-logo-gold/90 text-white font-bold py-5 sm:py-7 px-8 sm:px-12 rounded-2xl shadow-lg shadow-logo-gold/20 transition-all hover:-translate-y-1 active:translate-y-0 text-xs sm:text-base h-auto">
                        Verify CV & Begin Audit
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
};

export default Projects;
