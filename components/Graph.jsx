import React, {useEffect, useState} from 'react';
import {View, Alert, Dimensions} from 'react-native';
import Svg, {Circle, G, Line, Text} from 'react-native-svg';
import * as d3 from 'd3-force';
import {useNavigation} from '@react-navigation/native';


function getColor(id) {
  if (id.includes('shell/prd')) {
    return '#34d399';
  } else if (id.includes('shell/api')) {
    return '#818cf8';
  } else {
    return '#60a5fa';
  }
}

const height = Dimensions.get('window').height;
const width = Dimensions.get('window').width;

const ForceDirectedGraph = () => {
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const navigation = useNavigation();

  useEffect(() => {
    // Initialize nodes and links
    const initialNodes = [
      {id: 'shell/prd/index.md', name: 'Prd'},
      {id: 'shell/api/main.yaml', name: 'Main API'},
      {id: 'shell/api/account_user.yaml', name: 'Account User API'},
      {id: 'shell/api/market_data.yaml', name: 'Market Data API'},
      {id: 'shell/api/order_management.yaml', name: 'Order Management API'},
      {id: 'shell/server/account_user.js', name: 'Account User'},
    ];
    const initialLinks = [
      {source: 'shell/prd/index.md', target: 'shell/api/main.yaml'},
      {source: 'shell/api/main.yaml', target: 'shell/api/account_user.yaml'},
      {source: 'shell/api/main.yaml', target: 'shell/api/market_data.yaml'},
      {
        source: 'shell/api/main.yaml',
        target: 'shell/api/order_management.yaml',
      },
      {
        source: 'shell/server/account_user.js',
        target: 'shell/api/account_user.yaml',
      },
    ];

    // Create simulation
    const simulation = d3
      .forceSimulation(initialNodes)
      .force(
        'link',
        d3
          .forceLink(initialLinks)
          .id(d => d.id)
          .distance(100),
      )
      .force('charge', d3.forceManyBody().strength(-200))
      .force('center', d3.forceCenter(width/2, height/3))
      .on('tick', () => {
        // Update nodes and links on each tick
        setNodes([...initialNodes]);
        setLinks([...initialLinks]);
      });

    return () => simulation.stop(); // Cleanup simulation
  }, []);

  // Node touch handler
  const handleNodeTouch = node => {
    // Alert.alert('Node Touched', `You touched ${node.name}`);
    console.log('Node Touched', `You touched ${node.name}`);
    // Add any custom logic for when a node is touched
    navigation.navigate('Details');
  };

  return (
    <View className="flex-1 justify-center items-center">
      <Svg
        // height="400"
        // width="400"
        className="border border-gray-300 rounded-lg">
        {/* Render links */}
        {links.map((link, index) => (
          <Line
            key={index}
            x1={link.source.x}
            y1={link.source.y}
            x2={link.target.x}
            y2={link.target.y}
            stroke="gray"
            strokeWidth="1"
          />
        ))}
        {/* Render nodes */}
        {nodes.map((node, index) => {
          const color = getColor(node.id);
          return (
            <G key={index}>
              <Circle
                // key={index}
                cx={node.x}
                cy={node.y + 20}
                r={40}
                fill={'blue'}
                className="hover:fill-red-500"
                onPressIn={() => handleNodeTouch(node)} // Handle touch event
              />
              <Circle
                // key={index}
                cx={node.x}
                cy={node.y + 20}
                r={38}
                fill={color}
                className="hover:fill-red-500"
                onPressIn={() => handleNodeTouch(node)} // Handle touch event
              />

              <Text
                x={node.x}
                y={node.y} // Adjust the y position for the label
                textAnchor="middle"
                fontSize="14"
                fill="black"
                stroke="black"
                strokeWidth="0.2">
                {node.name}
              </Text>
            </G>
          );
        })}
      </Svg>
    </View>
  );
};

export default ForceDirectedGraph;
