<View>
  <View
    style={{
      flexDirection: "row-reverse",
      marginTop: hp(0.64),
      marginBottom: hp(0.64),
      marginRight: hp(0.64),
      backgroundColor: "#A5C9CA",
      borderRadius: 15,
      width: wp(19),
      padding: 5,
      textAlign: "right", // اضافه کردن ویژگی textAlign به سمت راست
    }}
  >
    <Text style={[styles.item]}>موجودی کالا:</Text>
    <Text style={styles.itemNumber}>{item.mojodiMeg}</Text>
  </View>
</View>;
