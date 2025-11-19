import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { 
  ArrowLeft, Save, Plus, X, Copy, 
  Sparkles, Image as ImageIcon, AlignLeft, LayoutGrid 
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface APlusContentManagerProps {
  onBack: () => void;
  productSku?: string;
}

interface ContentModule {
  id: string;
  type: "text" | "image" | "comparison" | "feature-grid" | "banner";
  content: any;
}

export default function APlusContentManager({ onBack, productSku }: APlusContentManagerProps) {
  const [activeTab, setActiveTab] = useState("editor");
  const [selectedMarketplace, setSelectedMarketplace] = useState("amazon");
  const [contentModules, setContentModules] = useState<ContentModule[]>([
    {
      id: "1",
      type: "banner",
      content: {
        image: "https://images.unsplash.com/photo-1674027392842-29f8354e236c?w=1200",
        title: "Premium 4K Television Experience",
        subtitle: "Quantum Dot Technology for Stunning Picture Quality"
      }
    },
    {
      id: "2",
      type: "feature-grid",
      content: {
        features: [
          { icon: "📺", title: "4K UHD Resolution", description: "Crystal-clear 3840 x 2160 picture" },
          { icon: "🎨", title: "Quantum Dot Color", description: "Over 1 billion shades of color" },
          { icon: "🔊", title: "Dolby Atmos Audio", description: "Immersive 3D sound experience" },
          { icon: "📱", title: "Smart TV Platform", description: "Access all your favorite apps" },
        ]
      }
    }
  ]);

  const [globalContent, setGlobalContent] = useState({
    brandStory: "Samsung has been at the forefront of television innovation for decades. Our Quantum 4K series represents the pinnacle of display technology, combining cutting-edge hardware with intelligent software to deliver an unparalleled viewing experience.",
    keyFeatures: [
      "Quantum Dot technology for billion shades of color",
      "4K UHD Resolution (3840 x 2160)",
      "HDR10+ support for enhanced contrast",
      "120Hz refresh rate for smooth motion",
      "Smart TV with voice control"
    ],
    technicalSpecs: "Dimensions: 57.1 x 32.7 x 3.0 inches | Weight: 48.5 lbs | VESA: 400x300mm"
  });

  const addModule = (type: ContentModule["type"]) => {
    const newModule: ContentModule = {
      id: Date.now().toString(),
      type,
      content: getDefaultContent(type)
    };
    setContentModules([...contentModules, newModule]);
    toast.success(`Added ${type} module`);
  };

  const getDefaultContent = (type: ContentModule["type"]) => {
    switch (type) {
      case "text":
        return { heading: "New Section", body: "Enter your content here..." };
      case "image":
        return { url: "", caption: "" };
      case "comparison":
        return { 
          features: ["Feature 1", "Feature 2", "Feature 3"],
          products: [
            { name: "Basic Model", values: ["❌", "❌", "✅"] },
            { name: "Pro Model", values: ["✅", "✅", "✅"] }
          ]
        };
      case "feature-grid":
        return { 
          features: [
            { icon: "⭐", title: "Feature", description: "Description" }
          ]
        };
      case "banner":
        return { image: "", title: "", subtitle: "" };
      default:
        return {};
    }
  };

  const removeModule = (id: string) => {
    setContentModules(contentModules.filter(m => m.id !== id));
    toast.success("Module removed");
  };

  const moveModule = (index: number, direction: "up" | "down") => {
    const newModules = [...contentModules];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newModules.length) {
      [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];
      setContentModules(newModules);
    }
  };

  const saveContent = () => {
    toast.success("A+ Content saved successfully!");
  };

  const publishContent = () => {
    toast.success(`Publishing to ${selectedMarketplace}...`);
  };

  const syncToOtherMarketplaces = () => {
    toast.success("Syncing content to all active marketplaces...");
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card sticky top-0 z-10">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <div>
                <h1 className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-yellow-500" />
                  A+ Content Manager
                </h1>
                <p className="text-sm text-muted-foreground">
                  Create enhanced product listings for {selectedMarketplace}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedMarketplace} onValueChange={setSelectedMarketplace}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="amazon">Amazon</SelectItem>
                  <SelectItem value="walmart">Walmart</SelectItem>
                  <SelectItem value="ebay">eBay</SelectItem>
                  <SelectItem value="global">Global (All)</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={syncToOtherMarketplaces}>
                <Copy className="mr-2 h-4 w-4" />
                Sync to All
              </Button>
              <Button variant="outline" onClick={saveContent}>
                <Save className="mr-2 h-4 w-4" />
                Save Draft
              </Button>
              <Button onClick={publishContent}>
                Publish
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-12 gap-6">
          {/* Editor */}
          <div className="col-span-8">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6">
                <TabsTrigger value="editor">Content Editor</TabsTrigger>
                <TabsTrigger value="preview">Preview</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              {/* Editor Tab */}
              <TabsContent value="editor" className="space-y-4">
                {/* Global Content */}
                <Card>
                  <CardHeader>
                    <CardTitle>Global Content (Shared Across All Marketplaces)</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Brand Story</Label>
                      <Textarea
                        value={globalContent.brandStory}
                        onChange={(e) => setGlobalContent({...globalContent, brandStory: e.target.value})}
                        rows={4}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Key Features</Label>
                      {globalContent.keyFeatures.map((feature, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            value={feature}
                            onChange={(e) => {
                              const newFeatures = [...globalContent.keyFeatures];
                              newFeatures[index] = e.target.value;
                              setGlobalContent({...globalContent, keyFeatures: newFeatures});
                            }}
                          />
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              const newFeatures = globalContent.keyFeatures.filter((_, i) => i !== index);
                              setGlobalContent({...globalContent, keyFeatures: newFeatures});
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setGlobalContent({
                          ...globalContent, 
                          keyFeatures: [...globalContent.keyFeatures, ""]
                        })}
                      >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Feature
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                <Separator />

                {/* Content Modules */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3>Content Modules</h3>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => addModule("text")}>
                        <AlignLeft className="mr-2 h-4 w-4" />
                        Text
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => addModule("image")}>
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Image
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => addModule("feature-grid")}>
                        <LayoutGrid className="mr-2 h-4 w-4" />
                        Feature Grid
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => addModule("banner")}>
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Banner
                      </Button>
                    </div>
                  </div>

                  {contentModules.map((module, index) => (
                    <Card key={module.id}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-base flex items-center gap-2">
                            {module.type === "text" && <AlignLeft className="h-4 w-4" />}
                            {module.type === "image" && <ImageIcon className="h-4 w-4" />}
                            {module.type === "feature-grid" && <LayoutGrid className="h-4 w-4" />}
                            {module.type === "banner" && <ImageIcon className="h-4 w-4" />}
                            {module.type.charAt(0).toUpperCase() + module.type.slice(1)} Module
                          </CardTitle>
                          <div className="flex items-center gap-2">
                            <Button variant="ghost" size="sm" onClick={() => moveModule(index, "up")} disabled={index === 0}>
                              ↑
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => moveModule(index, "down")} disabled={index === contentModules.length - 1}>
                              ↓
                            </Button>
                            <Button variant="ghost" size="sm" onClick={() => removeModule(module.id)}>
                              <X className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {module.type === "banner" && (
                          <div className="space-y-4">
                            <div className="space-y-2">
                              <Label>Banner Image URL</Label>
                              <Input
                                value={module.content.image}
                                onChange={(e) => {
                                  const newModules = [...contentModules];
                                  newModules[index].content.image = e.target.value;
                                  setContentModules(newModules);
                                }}
                                placeholder="https://..."
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label>Title</Label>
                                <Input
                                  value={module.content.title}
                                  onChange={(e) => {
                                    const newModules = [...contentModules];
                                    newModules[index].content.title = e.target.value;
                                    setContentModules(newModules);
                                  }}
                                />
                              </div>
                              <div className="space-y-2">
                                <Label>Subtitle</Label>
                                <Input
                                  value={module.content.subtitle}
                                  onChange={(e) => {
                                    const newModules = [...contentModules];
                                    newModules[index].content.subtitle = e.target.value;
                                    setContentModules(newModules);
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {module.type === "feature-grid" && (
                          <div className="space-y-4">
                            {module.content.features.map((feature: any, featureIndex: number) => (
                              <div key={featureIndex} className="grid grid-cols-12 gap-2 items-end">
                                <div className="col-span-2 space-y-2">
                                  <Label className="text-xs">Icon</Label>
                                  <Input
                                    value={feature.icon}
                                    onChange={(e) => {
                                      const newModules = [...contentModules];
                                      newModules[index].content.features[featureIndex].icon = e.target.value;
                                      setContentModules(newModules);
                                    }}
                                  />
                                </div>
                                <div className="col-span-4 space-y-2">
                                  <Label className="text-xs">Title</Label>
                                  <Input
                                    value={feature.title}
                                    onChange={(e) => {
                                      const newModules = [...contentModules];
                                      newModules[index].content.features[featureIndex].title = e.target.value;
                                      setContentModules(newModules);
                                    }}
                                  />
                                </div>
                                <div className="col-span-5 space-y-2">
                                  <Label className="text-xs">Description</Label>
                                  <Input
                                    value={feature.description}
                                    onChange={(e) => {
                                      const newModules = [...contentModules];
                                      newModules[index].content.features[featureIndex].description = e.target.value;
                                      setContentModules(newModules);
                                    }}
                                  />
                                </div>
                                <div className="col-span-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      const newModules = [...contentModules];
                                      newModules[index].content.features = newModules[index].content.features.filter((_: any, i: number) => i !== featureIndex);
                                      setContentModules(newModules);
                                    }}
                                  >
                                    <X className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const newModules = [...contentModules];
                                newModules[index].content.features.push({ icon: "⭐", title: "", description: "" });
                                setContentModules(newModules);
                              }}
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Add Feature
                            </Button>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  ))}

                  {contentModules.length === 0 && (
                    <div className="border-2 border-dashed rounded-lg p-12 text-center">
                      <p className="text-muted-foreground mb-4">No content modules yet</p>
                      <p className="text-sm text-muted-foreground mb-4">
                        Add content modules using the buttons above to build your A+ Content
                      </p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Preview Tab */}
              <TabsContent value="preview">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Preview - {selectedMarketplace}</CardTitle>
                      <Badge>{contentModules.length} modules</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Brand Story */}
                    <div className="border-b pb-6">
                      <h3 className="mb-2">Brand Story</h3>
                      <p className="text-muted-foreground">{globalContent.brandStory}</p>
                    </div>

                    {/* Content Modules Preview */}
                    {contentModules.map((module) => (
                      <div key={module.id} className="border rounded-lg p-4">
                        {module.type === "banner" && module.content.image && (
                          <div className="relative">
                            <ImageWithFallback
                              src={module.content.image}
                              alt="Banner"
                              className="w-full h-64 object-cover rounded-lg"
                            />
                            {module.content.title && (
                              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 rounded-b-lg">
                                <h2 className="text-white text-2xl">{module.content.title}</h2>
                                <p className="text-white/90">{module.content.subtitle}</p>
                              </div>
                            )}
                          </div>
                        )}

                        {module.type === "feature-grid" && (
                          <div className="grid grid-cols-2 gap-4">
                            {module.content.features.map((feature: any, idx: number) => (
                              <div key={idx} className="border rounded-lg p-4">
                                <div className="text-3xl mb-2">{feature.icon}</div>
                                <h4 className="mb-1">{feature.title}</h4>
                                <p className="text-sm text-muted-foreground">{feature.description}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}

                    {/* Key Features */}
                    <div className="border-t pt-6">
                      <h3 className="mb-4">Key Features</h3>
                      <ul className="space-y-2">
                        {globalContent.keyFeatures.map((feature, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-green-600">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Settings Tab */}
              <TabsContent value="settings">
                <Card>
                  <CardHeader>
                    <CardTitle>Content Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Auto-Sync to Marketplaces</Label>
                      <div className="space-y-2">
                        {["Amazon", "Walmart", "eBay"].map((mp) => (
                          <div key={mp} className="flex items-center justify-between p-3 border rounded-lg">
                            <span>{mp}</span>
                            <Badge variant="outline">Auto-sync enabled</Badge>
                          </div>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    <div className="space-y-2">
                      <Label>Content Templates</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Load a template" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="electronics">Electronics Standard</SelectItem>
                          <SelectItem value="premium">Premium Product</SelectItem>
                          <SelectItem value="comparison">Comparison Focused</SelectItem>
                          <SelectItem value="minimal">Minimal Design</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar - Tips & Status */}
          <div className="col-span-4 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Publishing Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">Amazon</span>
                  <Badge variant="default">Published</Badge>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">Walmart</span>
                  <Badge variant="secondary">Draft</Badge>
                </div>
                <div className="flex items-center justify-between p-2 border rounded">
                  <span className="text-sm">eBay</span>
                  <Badge variant="outline">Not Started</Badge>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Best Practices</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>• Use high-quality images (min 1000px wide)</li>
                  <li>• Keep titles concise and descriptive</li>
                  <li>• Highlight unique selling points</li>
                  <li>• Include comparison tables</li>
                  <li>• Optimize for mobile viewing</li>
                  <li>• Use consistent branding</li>
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Module Limits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Modules Used:</span>
                    <span className="font-semibold">{contentModules.length} / 7</span>
                  </div>
                  <Progress value={(contentModules.length / 7) * 100} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}