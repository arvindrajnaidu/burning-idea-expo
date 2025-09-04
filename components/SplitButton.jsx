import React, { useContext } from "react";
import { View, Text, TouchableOpacity } from "react-native";

const SplitButton = () => {
  const { env, switchEnv } = useContext(AppContext);
  const isProd = env.name === "Production";
  return (
    <View className="flex-row w-48 my-2">
      {/* Production Button */}
      <TouchableOpacity
        onPress={() => !isProd && switchEnv()}
        className={`flex-1 ${!isProd ? 'bg-slate-400' : 'bg-green-500'} justify-center items-center p-2 rounded-l-lg border-r border-white`}
      >
        <Text className="text-white">Production</Text>
      </TouchableOpacity>

      {/* Stage Button */}
      <TouchableOpacity
        onPress={() => isProd && switchEnv()}
        className={`flex-1 ${isProd ? 'bg-slate-400' : 'bg-green-500'}  justify-center items-center p-2 rounded-r-lg`}
      >
        <Text className="text-white">Stage</Text>
      </TouchableOpacity>
    </View>
  );
};

export default SplitButton;
