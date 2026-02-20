import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, BookOpen, Briefcase, Users } from "lucide-react";

const AdultTwinCourseDisciplines = () => {
  const courseCategories = [
    {
      title: "Business & Management",
      icon: Briefcase,
      borderClass: "border-logo-blue/20",
      gradientFrom: "from-logo-blue/20",
      gradientTo: "to-logo-blue/40",
      iconColor: "text-logo-blue",
      checkColor: "text-logo-blue",
      courses: [
        "Business Administration / Management",
        "Project Management",
        "Human Resource Management",
        "Marketing & Advertising",
        "Entrepreneurship"
      ]
    },
    {
      title: "Social Sciences & Policy",
      icon: Users,
      borderClass: "border-cyber-blue/20",
      gradientFrom: "from-cyber-blue/20",
      gradientTo: "to-cyber-blue/40",
      iconColor: "text-cyber-blue",
      checkColor: "text-cyber-blue",
      courses: [
        "Political Science / International Relations",
        "Sociology / Development Studies",
        "Public Policy & Governance",
        "Criminology & Peace Studies",
        "Law"
      ]
    },
    {
      title: "Media, Communications & Arts",
      icon: BookOpen,
      borderClass: "border-ai-accent/20",
      gradientFrom: "from-ai-accent/20",
      gradientTo: "to-ai-accent/40",
      iconColor: "text-ai-accent",
      checkColor: "text-ai-accent",
      courses: [
        "Journalism",
        "Public Relations",
        "Creative Writing / Literature",
        "Media & Cultural Studies"
      ]
    },
    {
      title: "Education & Development",
      icon: CheckCircle,
      borderClass: "border-logo-teal/20",
      gradientFrom: "from-logo-teal/20",
      gradientTo: "to-logo-teal/40",
      iconColor: "text-logo-teal",
      checkColor: "text-logo-teal",
      courses: [
        "Curriculum Studies / Instructional Design",
        "Educational Leadership & Management",
        "Adult & Community Education",
        "Agribusiness / Agricultural Economics",
        "Environmental Studies / Climate Policy"
      ]
    }
  ];

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-lg sm:text-xl lg:text-2xl font-bold mb-4">
            Course Disciplines Available
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl mx-auto">
            Access specialized training modules once logged in to your Twin dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
          {courseCategories.map((category, idx) => {
            const IconComponent = category.icon;

            return (
              <Card key={idx} className={`border-2 ${category.borderClass} shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}>
                <CardContent className="p-6">
                  <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br ${category.gradientFrom} ${category.gradientTo} mb-6`}>
                    <IconComponent className={`h-8 w-8 ${category.iconColor}`} />
                  </div>
                  <h3 className="text-sm font-bold mb-4">{category.title}</h3>
                  <div className="space-y-2">
                    {category.courses.map((course, courseIdx) => (
                      <div key={courseIdx} className="flex items-start gap-2">
                        <CheckCircle className={`h-4 w-4 ${category.checkColor} flex-shrink-0 mt-0.5`} />
                        <span className="text-xs leading-tight text-foreground">{course}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default AdultTwinCourseDisciplines;
