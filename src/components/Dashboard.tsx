import { Property } from "@/data/properties";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Building2, Home, TrendingUp, MapPin, Sofa } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

interface DashboardProps {
  properties: Property[];
}

export const Dashboard = ({ properties }: DashboardProps) => {
  const totalProperties = properties.length;
  const averageRent = totalProperties > 0 
    ? Math.round(properties.reduce((sum, p) => sum + p.rent, 0) / totalProperties)
    : 0;
  const medianRent = totalProperties > 0
    ? Math.round([...properties].sort((a, b) => a.rent - b.rent)[Math.floor(totalProperties / 2)]?.rent || 0)
    : 0;

  // BHK distribution with average rent
  const bhkDistribution = properties.reduce((acc: any, p) => {
    if (!acc[p.bhk]) {
      acc[p.bhk] = { count: 0, totalRent: 0 };
    }
    acc[p.bhk].count++;
    acc[p.bhk].totalRent += p.rent;
    return acc;
  }, {});

  const bhkData = Object.entries(bhkDistribution).map(([bhk, data]: [string, any]) => ({
    bhk,
    count: data.count,
    averageRent: Math.round(data.totalRent / data.count),
  }));

  // Furnishing distribution
  const furnishingData = properties.reduce((acc: any, p) => {
    acc[p.furnishing] = (acc[p.furnishing] || 0) + 1;
    return acc;
  }, {});

  const furnishingChartData = Object.entries(furnishingData).map(([name, value]) => ({
    name,
    value,
  }));

  // Top localities by average rent
  const localityStats = properties.reduce((acc: any, p) => {
    if (!acc[p.locality]) {
      acc[p.locality] = { totalRent: 0, count: 0 };
    }
    acc[p.locality].totalRent += p.rent;
    acc[p.locality].count++;
    return acc;
  }, {});

  const topLocalities = Object.entries(localityStats)
    .map(([locality, data]: [string, any]) => ({
      locality,
      averageRent: Math.round(data.totalRent / data.count),
    }))
    .sort((a, b) => b.averageRent - a.averageRent)
    .slice(0, 10);

  const mostExpensive = topLocalities[0]?.locality || "N/A";
  const mostAffordable = topLocalities[topLocalities.length - 1]?.locality || "N/A";

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--accent))', 'hsl(var(--success))', 'hsl(var(--warning))'];

  return (
    <div className="space-y-8 py-12 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Market Overview</h2>
        <p className="text-muted-foreground">Comprehensive analysis of Pune rental market</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Building2 className="w-4 h-4" />
              Total Properties
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{totalProperties}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-success/10 to-accent/10 border-success/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Average Rent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-success">₹{averageRent.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-warning/10 to-accent/10 border-warning/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Home className="w-4 h-4" />
              Median Rent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-warning">₹{medianRent.toLocaleString()}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-accent/10 to-primary/10 border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Most Expensive
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-accent truncate">{mostExpensive}</div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-primary/10 to-success/10 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Sofa className="w-4 h-4" />
              Most Affordable
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-primary truncate">{mostAffordable}</div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top 10 Localities by Average Rent</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topLocalities} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis dataKey="locality" type="category" width={100} />
                <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                <Bar dataKey="averageRent" fill="hsl(var(--primary))" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Property Distribution by BHK</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bhkData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bhk" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--accent))" name="Properties" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Rent by BHK Type</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={bhkData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="bhk" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${Number(value).toLocaleString()}`} />
                <Bar dataKey="averageRent" fill="hsl(var(--success))" name="Avg Rent" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Furnishing Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={furnishingChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {furnishingChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
