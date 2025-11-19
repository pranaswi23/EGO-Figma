import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from './ui/dialog';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { ScrollArea } from './ui/scroll-area';
import { 
  Network, 
  ZoomIn, 
  ZoomOut, 
  Maximize2, 
  Plus, 
  Edit, 
  Trash2, 
  Link2, 
  Package,
  ShoppingCart,
  Tag,
  Box,
  Barcode,
  Grid3x3,
  Save,
  X,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { skuHierarchyService } from '../utils/skuHierarchyService';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface HierarchyNode {
  id: string;
  name: string;
  sku?: string;
  level: 'global' | 'regional' | 'mfsku' | 'marketplace' | 'identifier' | 'individual';
  parentId?: string;
  children?: HierarchyNode[];
  metadata?: {
    region?: string;
    marketplace?: string;
    fulfillment?: string;
    quantity?: number;
    status?: string;
  };
}

interface ProductHierarchyMindmapProps {
  brandId?: string;
  initialData?: HierarchyNode[];
  onSave?: (data: HierarchyNode[]) => void;
  readonly?: boolean;
}

const LEVEL_CONFIG = {
  global: { icon: Network, color: '#7cb342', label: 'Global SKU' },
  regional: { icon: Grid3x3, color: '#ff8c42', label: 'Regional SKU' },
  mfsku: { icon: Package, color: '#2196F3', label: 'MFSKU' },
  marketplace: { icon: ShoppingCart, color: '#9C27B0', label: 'Marketplace' },
  identifier: { icon: Tag, color: '#FF5722', label: 'Identifier' },
  individual: { icon: Barcode, color: '#607D8B', label: 'Individual SKU' }
};

export default function ProductHierarchyMindmap({
  brandId,
  initialData = [],
  onSave,
  readonly = false
}: ProductHierarchyMindmapProps) {
  const [nodes, setNodes] = useState<HierarchyNode[]>(initialData);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState<HierarchyNode | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  // Load hierarchies from backend on mount
  useEffect(() => {
    loadHierarchies();
  }, [brandId]);

  const loadHierarchies = async () => {
    setIsLoading(true);
    try {
      console.log('🔍 Loading products from all sources...');
      
      // Load from BOTH staging area AND SKU hierarchy
      const [stagingResult, hierarchyResult] = await Promise.all([
        loadFromStaging(),
        skuHierarchyService.getAllHierarchies()
      ]);
      
      let allNodes: HierarchyNode[] = [];
      
      // 1. Load from SKU Hierarchy system (the full 6-level hierarchy)
      if (hierarchyResult.success && hierarchyResult.hierarchies && hierarchyResult.hierarchies.length > 0) {
        console.log(`✅ Found ${hierarchyResult.hierarchies.length} products in SKU Hierarchy`);
        const hierarchyNodes = transformHierarchiesToNodes(hierarchyResult.hierarchies);
        allNodes = [...allNodes, ...hierarchyNodes];
      } else {
        console.log('ℹ️ No products found in SKU Hierarchy system');
      }
      
      // 2. Load from Staging Area (manual entry products)
      if (stagingResult.length > 0) {
        console.log(`✅ Found ${stagingResult.length} products in Staging Area`);
        const stagingNodes = transformStagingToNodes(stagingResult);
        allNodes = [...allNodes, ...stagingNodes];
      } else {
        console.log('ℹ️ No products found in Staging Area');
      }
      
      console.log(`📊 Total: ${allNodes.length} nodes to display`);
      setNodes(allNodes);
      
      // Auto-expand all nodes for initial view
      const allNodeIds = new Set(allNodes.map(n => n.id));
      setExpandedNodes(allNodeIds);
      
      if (allNodes.length > 0) {
        const globalCount = allNodes.filter(n => n.level === 'global').length;
        toast.success(`Loaded ${globalCount} products`);
      }
    } catch (error) {
      console.error('❌ Error loading products:', error);
      toast.error('Failed to load products');
      setNodes([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load products from staging area
  const loadFromStaging = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-4ef460b2/staging`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        return data.stagedProducts || [];
      }
      return [];
    } catch (error) {
      console.error('Error loading staging products:', error);
      return [];
    }
  };

  // Transform staging products to mindmap nodes (simplified hierarchy)
  const transformStagingToNodes = (stagingProducts: any[]): HierarchyNode[] => {
    const nodes: HierarchyNode[] = [];

    stagingProducts.forEach(product => {
      // Create a simple Global SKU node for each staged product
      const globalNode: HierarchyNode = {
        id: `staging_${product.id || product.mfrSku}`,
        name: product.productData?.title || product.mfrSku,
        sku: product.mfrSku,
        level: 'global',
        metadata: {
          status: `Staging (${product.stagingStatus})`,
          quantity: 0,
          brandName: product.brandName
        }
      };
      nodes.push(globalNode);
    });

    return nodes;
  };

  // Transform backend hierarchy data to mindmap node format
  const transformHierarchiesToNodes = (hierarchies: any[]): HierarchyNode[] => {
    const nodes: HierarchyNode[] = [];

    hierarchies.forEach(globalSku => {
      // Create Global SKU node
      const globalNode: HierarchyNode = {
        id: globalSku.id,
        name: globalSku.title,
        sku: globalSku.sku,
        level: 'global',
        metadata: {
          status: 'Active',
          quantity: globalSku.totalQuantity
        }
      };
      nodes.push(globalNode);

      // Create Regional SKU nodes
      if (globalSku.regionalSkus && globalSku.regionalSkus.length > 0) {
        globalSku.regionalSkus.forEach((regional: any) => {
          const regionalNode: HierarchyNode = {
            id: regional.id,
            name: regional.title,
            sku: regional.sku,
            level: 'regional',
            parentId: globalNode.id,
            metadata: {
              region: regional.region,
              status: 'Active',
              quantity: regional.quantity
            }
          };
          nodes.push(regionalNode);

          // Create Marketplace ID nodes (these are MFSKUs in the backend)
          if (regional.marketplaceIds && regional.marketplaceIds.length > 0) {
            regional.marketplaceIds.forEach((marketplace: any) => {
              const marketplaceNode: HierarchyNode = {
                id: marketplace.id,
                name: marketplace.title,
                sku: marketplace.marketplaceId,
                level: 'marketplace',
                parentId: regionalNode.id,
                metadata: {
                  marketplace: marketplace.marketplace,
                  status: marketplace.status
                }
              };
              nodes.push(marketplaceNode);

              // Create Individual SKU nodes
              if (marketplace.marketplaceSkus && marketplace.marketplaceSkus.length > 0) {
                marketplace.marketplaceSkus.forEach((sku: any) => {
                  const skuNode: HierarchyNode = {
                    id: sku.id,
                    name: `${sku.fulfillmentType} - ${sku.quantity} units`,
                    sku: sku.sku,
                    level: 'individual',
                    parentId: marketplaceNode.id,
                    metadata: {
                      fulfillment: sku.fulfillmentType,
                      quantity: sku.quantity,
                      status: 'Active'
                    }
                  };
                  nodes.push(skuNode);
                });
              }
            });
          }
        });
      }
    });

    return nodes;
  };

  // Build tree structure from flat nodes
  const buildTree = (nodes: HierarchyNode[]): HierarchyNode[] => {
    const nodeMap = new Map<string, HierarchyNode>();
    const roots: HierarchyNode[] = [];

    // Create map of all nodes
    nodes.forEach(node => {
      nodeMap.set(node.id, { ...node, children: [] });
    });

    // Build parent-child relationships
    nodes.forEach(node => {
      const treeNode = nodeMap.get(node.id);
      if (treeNode) {
        if (node.parentId) {
          const parent = nodeMap.get(node.parentId);
          if (parent) {
            parent.children = parent.children || [];
            parent.children.push(treeNode);
          }
        } else {
          roots.push(treeNode);
        }
      }
    });

    return roots;
  };

  const tree = buildTree(nodes);

  // Calculate node positions in tree layout
  const calculateLayout = (node: HierarchyNode, depth: number = 0, index: number = 0, siblingCount: number = 1) => {
    const horizontalSpacing = 300;
    const verticalSpacing = 150;
    
    const x = 100 + depth * horizontalSpacing;
    const totalHeight = siblingCount * verticalSpacing;
    const y = 100 + index * verticalSpacing - totalHeight / 2 + verticalSpacing / 2;

    return { x, y };
  };

  // Render tree nodes recursively
  const renderNode = (node: HierarchyNode, depth: number = 0, index: number = 0, siblingCount: number = 1, parentPos?: { x: number; y: number }) => {
    const pos = calculateLayout(node, depth, index, siblingCount);
    const isExpanded = expandedNodes.has(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const config = LEVEL_CONFIG[node.level];
    const Icon = config.icon;

    const elements: JSX.Element[] = [];
    
    // Create unique key prefix using depth and index to prevent collisions
    const uniqueKeyPrefix = `d${depth}-i${index}`;

    // Draw connection line from parent
    if (parentPos) {
      elements.push(
        <line
          key={`line-${uniqueKeyPrefix}-${node.id}`}
          x1={parentPos.x + 60}
          y1={parentPos.y + 30}
          x2={pos.x}
          y2={pos.y + 30}
          stroke="#e0e0e0"
          strokeWidth="2"
          markerEnd="url(#arrowhead)"
        />
      );
    }

    // Draw node
    elements.push(
      <g key={`node-${uniqueKeyPrefix}-${node.id}`} transform={`translate(${pos.x}, ${pos.y})`}>
        {/* Node background */}
        <rect
          x="0"
          y="0"
          width="240"
          height="60"
          rx="8"
          fill="white"
          stroke={config.color}
          strokeWidth="2"
          className="cursor-pointer hover:opacity-80 transition-opacity"
          onClick={() => setSelectedNode(node)}
        />
        
        {/* Icon circle */}
        <circle
          cx="30"
          cy="30"
          r="18"
          fill={config.color}
          opacity="0.1"
        />
        
        {/* Level badge */}
        <rect
          x="8"
          y="8"
          width="44"
          height="44"
          rx="22"
          fill={config.color}
          opacity="0.2"
        />

        {/* Node content */}
        <text
          x="60"
          y="22"
          className="text-xs font-medium"
          fill="#666"
        >
          {config.label}
        </text>
        <text
          x="60"
          y="40"
          className="text-sm font-semibold"
          fill="#000"
        >
          {node.name.length > 20 ? node.name.substring(0, 20) + '...' : node.name}
        </text>
        {node.sku && (
          <text
            x="60"
            y="52"
            className="text-xs"
            fill="#999"
          >
            {node.sku}
          </text>
        )}

        {/* Expand/collapse button */}
        {hasChildren && (
          <g
            className="cursor-pointer"
            onClick={(e) => {
              e.stopPropagation();
              const newExpanded = new Set(expandedNodes);
              if (isExpanded) {
                newExpanded.delete(node.id);
              } else {
                newExpanded.add(node.id);
              }
              setExpandedNodes(newExpanded);
            }}
          >
            <circle
              cx="220"
              cy="30"
              r="12"
              fill={config.color}
              className="hover:opacity-80"
            />
            <text
              x="220"
              y="35"
              textAnchor="middle"
              className="text-xs font-bold"
              fill="white"
            >
              {isExpanded ? '−' : '+'}
            </text>
          </g>
        )}

        {/* Action buttons (edit mode only) */}
        {!readonly && (
          <g transform="translate(180, 8)">
            <rect
              x="0"
              y="0"
              width="52"
              height="20"
              rx="4"
              fill="white"
              opacity="0.9"
            />
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedNode(node);
                setShowEditDialog(true);
              }}
            >
              <circle cx="14" cy="10" r="8" fill="#2196F3" opacity="0.1" />
            </g>
            <g
              className="cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                if (confirm(`Delete ${node.name}?`)) {
                  handleDeleteNode(node.id);
                }
              }}
            >
              <circle cx="38" cy="10" r="8" fill="#f44336" opacity="0.1" />
            </g>
          </g>
        )}
      </g>
    );

    // Recursively render children if expanded
    if (isExpanded && node.children) {
      node.children.forEach((child, childIndex) => {
        elements.push(
          ...renderNode(child, depth + 1, childIndex, node.children!.length, { x: pos.x, y: pos.y })
        );
      });
    }

    return elements;
  };

  const handleZoomIn = () => {
    setScale(prev => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setScale(prev => Math.max(prev - 0.2, 0.3));
  };

  const handleResetView = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleAddNode = (parentNode: HierarchyNode | null, newNode: Partial<HierarchyNode>) => {
    const node: HierarchyNode = {
      id: `node_${Date.now()}`,
      name: newNode.name || 'New Node',
      sku: newNode.sku,
      level: newNode.level || 'global',
      parentId: parentNode?.id,
      metadata: newNode.metadata
    };

    setNodes(prev => [...prev, node]);
    if (parentNode) {
      setExpandedNodes(prev => new Set([...prev, parentNode.id]));
    }
    toast.success(`Added ${LEVEL_CONFIG[node.level].label}`);
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<HierarchyNode>) => {
    setNodes(prev => prev.map(node => 
      node.id === nodeId ? { ...node, ...updates } : node
    ));
    toast.success('Node updated');
  };

  const handleDeleteNode = (nodeId: string) => {
    // Also delete all children recursively
    const getDescendants = (id: string): string[] => {
      const children = nodes.filter(n => n.parentId === id);
      return [id, ...children.flatMap(child => getDescendants(child.id))];
    };

    const toDelete = getDescendants(nodeId);
    setNodes(prev => prev.filter(node => !toDelete.includes(node.id)));
    toast.success('Node deleted');
  };

  const handleSave = () => {
    if (onSave) {
      onSave(nodes);
      toast.success('Hierarchy saved');
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Network className="h-5 w-5 text-[#7cb342]" />
              Product Hierarchy Mindmap
            </h3>
            {nodes.length > 0 && (
              <Badge variant="outline">
                {nodes.filter(n => n.level === 'global').length} Global SKUs
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Auto-loads products from backend • Click refresh to reload after adding products
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={loadHierarchies}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
          <Button variant="outline" size="sm" onClick={handleZoomOut}>
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleResetView}>
            <Maximize2 className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleZoomIn}>
            <ZoomIn className="h-4 w-4" />
          </Button>
          {!readonly && (
            <>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setSelectedNode(null);
                  setShowAddDialog(true);
                }}
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Root
              </Button>
              <Button 
                size="sm"
                onClick={handleSave}
                className="bg-[#7cb342] hover:bg-[#6fa038]"
              >
                <Save className="h-4 w-4 mr-1" />
                Save
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Legend */}
      <Card>
        <CardContent className="pt-4">
          <div className="flex flex-wrap gap-3">
            {Object.entries(LEVEL_CONFIG).map(([key, config]) => {
              const Icon = config.icon;
              return (
                <div key={key} className="flex items-center gap-2">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: config.color }}
                  />
                  <span className="text-xs">{config.label}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Mindmap Canvas */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div
            ref={containerRef}
            className="relative w-full h-[600px] bg-gray-50 cursor-move overflow-hidden"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <svg
              ref={svgRef}
              width="100%"
              height="100%"
              style={{
                transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                transformOrigin: '0 0'
              }}
            >
              {/* Arrow marker definition */}
              <defs>
                <marker
                  id="arrowhead"
                  markerWidth="10"
                  markerHeight="10"
                  refX="9"
                  refY="3"
                  orient="auto"
                >
                  <polygon points="0 0, 10 3, 0 6" fill="#e0e0e0" />
                </marker>
              </defs>

              {/* Render tree */}
              {isLoading ? (
                <g>
                  <text x="50" y="50" className="text-sm" fill="#7cb342">
                    Loading product hierarchies...
                  </text>
                </g>
              ) : tree.length > 0 ? (
                tree.map((root, index) => renderNode(root, 0, index, tree.length))
              ) : (
                <g>
                  <text x="50" y="50" className="text-sm" fill="#999">
                    No products found. Add products via Manual Entry or CSV Upload,
                  </text>
                  <text x="50" y="75" className="text-sm" fill="#999">
                    then click the Refresh button to load them here.
                  </text>
                </g>
              )}
            </svg>

            {/* Zoom indicator */}
            <div className="absolute bottom-4 right-4 bg-white px-3 py-1 rounded shadow text-xs">
              Zoom: {Math.round(scale * 100)}%
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Node Details Panel */}
      {selectedNode && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              {LEVEL_CONFIG[selectedNode.level].icon && (
                <div 
                  className="p-2 rounded" 
                  style={{ backgroundColor: `${LEVEL_CONFIG[selectedNode.level].color}20` }}
                >
                  {/* Icon placeholder */}
                </div>
              )}
              {selectedNode.name}
            </CardTitle>
            <CardDescription>{LEVEL_CONFIG[selectedNode.level].label}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {selectedNode.sku && (
              <div>
                <Label className="text-xs text-muted-foreground">SKU</Label>
                <p className="text-sm font-mono">{selectedNode.sku}</p>
              </div>
            )}
            {selectedNode.metadata && (
              <>
                {selectedNode.metadata.region && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Region</Label>
                    <p className="text-sm">{selectedNode.metadata.region}</p>
                  </div>
                )}
                {selectedNode.metadata.marketplace && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Marketplace</Label>
                    <p className="text-sm">{selectedNode.metadata.marketplace}</p>
                  </div>
                )}
                {selectedNode.metadata.fulfillment && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Fulfillment</Label>
                    <Badge variant="outline">{selectedNode.metadata.fulfillment}</Badge>
                  </div>
                )}
                {selectedNode.metadata.quantity !== undefined && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Quantity</Label>
                    <p className="text-sm">{selectedNode.metadata.quantity}</p>
                  </div>
                )}
              </>
            )}
            {!readonly && (
              <div className="flex gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowAddDialog(true);
                  }}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Add Child
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowEditDialog(true)}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  Edit
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Add Node Dialog */}
      <AddNodeDialog
        open={showAddDialog}
        onClose={() => setShowAddDialog(false)}
        onAdd={(newNode) => {
          handleAddNode(selectedNode, newNode);
          setShowAddDialog(false);
        }}
        parentNode={selectedNode}
      />

      {/* Edit Node Dialog */}
      {selectedNode && (
        <EditNodeDialog
          open={showEditDialog}
          onClose={() => setShowEditDialog(false)}
          onSave={(updates) => {
            handleUpdateNode(selectedNode.id, updates);
            setShowEditDialog(false);
          }}
          node={selectedNode}
        />
      )}
    </div>
  );
}

// Add Node Dialog Component
function AddNodeDialog({ 
  open, 
  onClose, 
  onAdd, 
  parentNode 
}: { 
  open: boolean; 
  onClose: () => void; 
  onAdd: (node: Partial<HierarchyNode>) => void;
  parentNode: HierarchyNode | null;
}) {
  const [formData, setFormData] = useState<Partial<HierarchyNode>>({
    name: '',
    sku: '',
    level: 'global',
    metadata: {}
  });

  const getNextLevel = (currentLevel?: string): HierarchyNode['level'] => {
    if (!currentLevel) return 'global';
    const levels: HierarchyNode['level'][] = ['global', 'regional', 'mfsku', 'marketplace', 'identifier', 'individual'];
    const currentIndex = levels.indexOf(currentLevel as HierarchyNode['level']);
    return levels[Math.min(currentIndex + 1, levels.length - 1)];
  };

  useEffect(() => {
    if (open) {
      setFormData({
        name: '',
        sku: '',
        level: parentNode ? getNextLevel(parentNode.level) : 'global',
        metadata: {}
      });
    }
  }, [open, parentNode]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New {parentNode ? 'Child' : 'Root'} Node</DialogTitle>
          <DialogDescription>
            {parentNode 
              ? `Adding child to ${parentNode.name}` 
              : 'Create a new root-level Global SKU'}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Level</Label>
            <Select
              value={formData.level}
              onValueChange={(value) => setFormData({ ...formData, level: value as HierarchyNode['level'] })}
              disabled={!!parentNode}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(LEVEL_CONFIG).map(([key, config]) => (
                  <SelectItem key={key} value={key}>
                    {config.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Name *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Product name"
            />
          </div>
          <div>
            <Label>SKU</Label>
            <Input
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="Optional SKU"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={() => onAdd(formData)}
            disabled={!formData.name}
            className="bg-[#7cb342] hover:bg-[#6fa038]"
          >
            Add Node
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Edit Node Dialog Component
function EditNodeDialog({ 
  open, 
  onClose, 
  onSave, 
  node 
}: { 
  open: boolean; 
  onClose: () => void; 
  onSave: (updates: Partial<HierarchyNode>) => void;
  node: HierarchyNode;
}) {
  const [formData, setFormData] = useState<Partial<HierarchyNode>>(node);

  useEffect(() => {
    if (open) {
      setFormData(node);
    }
  }, [open, node]);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Node</DialogTitle>
          <DialogDescription>Update node details</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <Label>Name *</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>
          <div>
            <Label>SKU</Label>
            <Input
              value={formData.sku || ''}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button 
            onClick={() => onSave(formData)}
            className="bg-[#7cb342] hover:bg-[#6fa038]"
          >
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
